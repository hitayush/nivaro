import { z } from "zod";
import { AppError } from "@/lib/errors";
import { getMetaGraphVersion } from "@/lib/integrations/meta-client";
import type { MediaFormat, NormalizedPost } from "@/modules/audit-engine/types";

const igProfileSchema = z.object({
  id: z.string(),
  followers_count: z.number().optional(),
});

const igMediaListSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      caption: z.string().optional(),
      media_type: z.string().optional(),
      media_product_type: z.string().optional(),
      timestamp: z.string(),
      like_count: z.number().optional(),
      comments_count: z.number().optional(),
    }),
  ),
});

const igMediaInsightsSchema = z.object({
  data: z.array(
    z.object({
      name: z.string(),
      values: z.array(z.object({ value: z.number().optional() })).optional(),
    }),
  ),
});

const fbPageProfileSchema = z.object({
  id: z.string(),
  followers_count: z.number().optional(),
  fan_count: z.number().optional(),
});

const fbPostsSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      message: z.string().optional(),
      created_time: z.string(),
      shares: z.object({ count: z.number().optional() }).optional(),
    }),
  ),
});

function mapIgFormat(mediaType?: string, productType?: string): MediaFormat {
  if (productType === "REELS") return "REEL";
  if (mediaType === "CAROUSEL_ALBUM") return "CAROUSEL";
  if (mediaType === "VIDEO") return "VIDEO";
  if (mediaType === "IMAGE") return "IMAGE";
  return "OTHER";
}

async function fetchJsonSafe<T>(url: string, schema: z.ZodType<T>): Promise<T | null> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    if (response.status === 401 || response.status === 400) {
      const body = (await response.json().catch(() => null)) as { error?: { code?: number } } | null;
      if (body?.error?.code === 190) {
        throw new AppError("META_REAUTH_REQUIRED", "Meta token expired or revoked", 409);
      }
    }
    return null;
  }
  const raw: unknown = await response.json();
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export async function collectSocialAccountSnapshot(params: {
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  externalAccountId: string;
  accessToken: string;
  windowStart: Date;
}): Promise<{ followersCount: number | null; posts: NormalizedPost[] }> {
  const version = getMetaGraphVersion();

  if (params.platform === "INSTAGRAM_PROFESSIONAL") {
    const profileUrl = new URL(`https://graph.facebook.com/${version}/${params.externalAccountId}`);
    profileUrl.searchParams.set("fields", "id,followers_count");
    profileUrl.searchParams.set("access_token", params.accessToken);
    const profile = await fetchJsonSafe(profileUrl.toString(), igProfileSchema);

    const mediaUrl = new URL(
      `https://graph.facebook.com/${version}/${params.externalAccountId}/media`,
    );
    mediaUrl.searchParams.set(
      "fields",
      "id,caption,media_type,media_product_type,timestamp,like_count,comments_count",
    );
    mediaUrl.searchParams.set("limit", "25");
    mediaUrl.searchParams.set("access_token", params.accessToken);

    const mediaList = await fetchJsonSafe(mediaUrl.toString(), igMediaListSchema);
    const recentMedia = (mediaList?.data ?? []).filter(
      (item) => new Date(item.timestamp) >= params.windowStart,
    );

    const posts: NormalizedPost[] = [];
    for (const item of recentMedia) {
      const insightsUrl = new URL(`https://graph.facebook.com/${version}/${item.id}/insights`);
      insightsUrl.searchParams.set("metric", "views,reach,saved,shares");
      insightsUrl.searchParams.set("access_token", params.accessToken);
      const insights = await fetchJsonSafe(insightsUrl.toString(), igMediaInsightsSchema);

      const metricValue = (name: string): number | null => {
        const entry = insights?.data.find((d) => d.name === name);
        const val = entry?.values?.[0]?.value;
        return typeof val === "number" ? val : null;
      };

      posts.push({
        id: item.id,
        publishedAt: item.timestamp,
        format: mapIgFormat(item.media_type, item.media_product_type),
        captionExcerpt: (item.caption ?? "").slice(0, 160),
        likes: typeof item.like_count === "number" ? item.like_count : null,
        comments: typeof item.comments_count === "number" ? item.comments_count : null,
        shares: metricValue("shares"),
        saves: metricValue("saved"),
        views: metricValue("views"),
        reach: metricValue("reach"),
      });
    }

    return {
      followersCount: profile?.followers_count ?? null,
      posts,
    };
  }

  // Facebook Page collection
  const pageUrl = new URL(`https://graph.facebook.com/${version}/${params.externalAccountId}`);
  pageUrl.searchParams.set("fields", "id,followers_count,fan_count");
  pageUrl.searchParams.set("access_token", params.accessToken);
  const page = await fetchJsonSafe(pageUrl.toString(), fbPageProfileSchema);

  const postsUrl = new URL(
    `https://graph.facebook.com/${version}/${params.externalAccountId}/posts`,
  );
  postsUrl.searchParams.set("fields", "id,message,created_time,shares");
  postsUrl.searchParams.set("limit", "25");
  postsUrl.searchParams.set("access_token", params.accessToken);

  const fbPosts = await fetchJsonSafe(postsUrl.toString(), fbPostsSchema);
  const posts: NormalizedPost[] = (fbPosts?.data ?? [])
    .filter((item) => new Date(item.created_time) >= params.windowStart)
    .map((item) => ({
      id: item.id,
      publishedAt: item.created_time,
      format: "OTHER",
      captionExcerpt: (item.message ?? "").slice(0, 160),
      likes: null,
      comments: null,
      shares: typeof item.shares?.count === "number" ? item.shares.count : null,
      saves: null,
      views: null,
      reach: null,
    }));

  return {
    followersCount: page?.followers_count ?? page?.fan_count ?? null,
    posts,
  };
}
