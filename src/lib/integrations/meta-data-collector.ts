import { z } from "zod";
import { AppError } from "@/lib/errors";
import {
  getMetaGraphVersion,
  metaFetchAllPages,
  metaFetchJson,
} from "@/lib/integrations/meta-client";
import type { MediaFormat, NormalizedPost } from "@/modules/audit-engine/types";

const metaPagingSchema = z
  .object({
    next: z.string().url().optional(),
  })
  .optional();

const igProfileSchema = z.object({
  id: z.string(),
  followers_count: z.number().optional(),
});

const igMediaPageSchema = z.object({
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
  paging: metaPagingSchema,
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

const fbPostsPageSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      message: z.string().optional(),
      created_time: z.string(),
      shares: z.object({ count: z.number().optional() }).optional(),
      reactions: z
        .object({
          summary: z.object({ total_count: z.number().optional() }).optional(),
        })
        .optional(),
      comments: z
        .object({
          summary: z.object({ total_count: z.number().optional() }).optional(),
        })
        .optional(),
    }),
  ),
  paging: metaPagingSchema,
});

function mapIgFormat(mediaType?: string, productType?: string): MediaFormat {
  if (productType === "REELS") return "REEL";
  if (mediaType === "CAROUSEL_ALBUM") return "CAROUSEL";
  if (mediaType === "VIDEO") return "VIDEO";
  if (mediaType === "IMAGE") return "IMAGE";
  return "OTHER";
}

async function fetchOptionalMetric<T>(
  url: string,
  schema: z.ZodType<T>,
  warnings: string[],
  context: string,
): Promise<T | null> {
  try {
    return await metaFetchJson(url, schema);
  } catch (error) {
    // Re-throw fatal auth and rate-limit errors instead of masking them as unavailable metrics.
    if (
      error instanceof AppError &&
      (error.code === "META_REAUTH_REQUIRED" ||
        error.code === "META_RATE_LIMITED" ||
        error.code === "META_PERMISSION_DENIED")
    ) {
      throw error;
    }
    const reason = error instanceof Error ? error.message : "unknown error";
    warnings.push(`${context}: ${reason}`);
    return null;
  }
}

export interface SocialAccountSnapshot {
  followersCount: number | null;
  posts: NormalizedPost[];
  truncated: boolean;
  warnings: string[];
}

export async function collectSocialAccountSnapshot(params: {
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  externalAccountId: string;
  accessToken: string;
  windowStart: Date;
  maxPages?: number;
}): Promise<SocialAccountSnapshot> {
  const version = getMetaGraphVersion();
  const warnings: string[] = [];
  const maxPages = params.maxPages ?? 8;

  if (params.platform === "INSTAGRAM_PROFESSIONAL") {
    const profileUrl = new URL(`https://graph.facebook.com/${version}/${params.externalAccountId}`);
    profileUrl.searchParams.set("fields", "id,followers_count");
    profileUrl.searchParams.set("access_token", params.accessToken);
    const profile = await fetchOptionalMetric(
      profileUrl.toString(),
      igProfileSchema,
      warnings,
      "ig_profile",
    );

    const mediaUrl = new URL(
      `https://graph.facebook.com/${version}/${params.externalAccountId}/media`,
    );
    mediaUrl.searchParams.set(
      "fields",
      "id,caption,media_type,media_product_type,timestamp,like_count,comments_count",
    );
    mediaUrl.searchParams.set("limit", "50");
    mediaUrl.searchParams.set("access_token", params.accessToken);

    const mediaResult = await metaFetchAllPages({
      initialUrl: mediaUrl.toString(),
      pageSchema: igMediaPageSchema,
      maxPages,
      stopWhen: (items) => {
        const last = items[items.length - 1];
        if (!last) return true;
        return new Date(last.timestamp) < params.windowStart;
      },
    });

    const recentMedia = mediaResult.items.filter(
      (item) => new Date(item.timestamp) >= params.windowStart,
    );

    const posts: NormalizedPost[] = [];
    for (const item of recentMedia) {
      const insightsUrl = new URL(`https://graph.facebook.com/${version}/${item.id}/insights`);
      insightsUrl.searchParams.set("metric", "views,reach,saved,shares");
      insightsUrl.searchParams.set("access_token", params.accessToken);
      const insights = await fetchOptionalMetric(
        insightsUrl.toString(),
        igMediaInsightsSchema,
        warnings,
        `ig_media_insights(${item.id})`,
      );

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
      truncated: mediaResult.truncated,
      warnings,
    };
  }

  // Facebook Page collection (paginated, includes reaction & comment summaries)
  const pageUrl = new URL(`https://graph.facebook.com/${version}/${params.externalAccountId}`);
  pageUrl.searchParams.set("fields", "id,followers_count,fan_count");
  pageUrl.searchParams.set("access_token", params.accessToken);
  const page = await fetchOptionalMetric(
    pageUrl.toString(),
    fbPageProfileSchema,
    warnings,
    "fb_page_profile",
  );

  const postsUrl = new URL(
    `https://graph.facebook.com/${version}/${params.externalAccountId}/posts`,
  );
  postsUrl.searchParams.set(
    "fields",
    "id,message,created_time,shares,reactions.limit(0).summary(true),comments.limit(0).summary(true)",
  );
  postsUrl.searchParams.set("limit", "50");
  postsUrl.searchParams.set("access_token", params.accessToken);

  const postsResult = await metaFetchAllPages({
    initialUrl: postsUrl.toString(),
    pageSchema: fbPostsPageSchema,
    maxPages,
    stopWhen: (items) => {
      const last = items[items.length - 1];
      if (!last) return true;
      return new Date(last.created_time) < params.windowStart;
    },
  });

  const posts: NormalizedPost[] = postsResult.items
    .filter((item) => new Date(item.created_time) >= params.windowStart)
    .map((item) => ({
      id: item.id,
      publishedAt: item.created_time,
      format: "OTHER",
      captionExcerpt: (item.message ?? "").slice(0, 160),
      likes:
        typeof item.reactions?.summary?.total_count === "number"
          ? item.reactions.summary.total_count
          : null,
      comments:
        typeof item.comments?.summary?.total_count === "number"
          ? item.comments.summary.total_count
          : null,
      shares: typeof item.shares?.count === "number" ? item.shares.count : null,
      saves: null,
      views: null,
      reach: null,
    }));

  return {
    followersCount: page?.followers_count ?? page?.fan_count ?? null,
    posts,
    truncated: postsResult.truncated,
    warnings,
  };
}
