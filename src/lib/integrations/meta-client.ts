import { z } from "zod";
import { AppError } from "@/lib/errors";

export const META_REQUIRED_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "read_insights",
  "instagram_basic",
  "instagram_manage_insights",
] as const;

const metaTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
  expires_in: z.number().optional(),
});

const metaUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
});

const metaAccountsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      category: z.string().optional(),
      access_token: z.string().min(1),
      fan_count: z.number().optional(),
      followers_count: z.number().optional(),
      instagram_business_account: z
        .object({
          id: z.string().min(1),
          username: z.string().optional(),
          name: z.string().optional(),
          followers_count: z.number().optional(),
          media_count: z.number().optional(),
        })
        .optional(),
    }),
  ),
});

export type DiscoveredMetaPage = z.infer<typeof metaAccountsResponseSchema>["data"][number];

const metaErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.number().optional(),
    error_subcode: z.number().optional(),
  }),
});

async function metaFetchJson<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    const json: unknown = await response.json();

    if (!response.ok) {
      const parsedErr = metaErrorSchema.safeParse(json);
      const code = parsedErr.success ? parsedErr.data.error.code : undefined;
      const message = parsedErr.success
        ? parsedErr.data.error.message
        : `Meta Graph API request failed with status ${response.status}`;

      if (code === 190) {
        throw new AppError("META_REAUTH_REQUIRED", "Meta authorization expired or was revoked", 409);
      }
      if (response.status === 429 || code === 4 || code === 17 || code === 32 || code === 613 || code === 80001) {
        throw new AppError("META_RATE_LIMITED", "Meta API rate limit reached. Please retry shortly.", 429);
      }
      throw new AppError("META_API_ERROR", message, 502);
    }

    return schema.parse(json);
  } finally {
    clearTimeout(timeout);
  }
}

export function getMetaGraphVersion(): string {
  return process.env.META_GRAPH_API_VERSION ?? "v22.0";
}

export async function exchangeCodeForLongLivedToken(params: {
  code: string;
  appId: string;
  appSecret: string;
  redirectUri: string;
}) {
  const version = getMetaGraphVersion();
  const shortUrl = new URL(`https://graph.facebook.com/${version}/oauth/access_token`);
  shortUrl.searchParams.set("client_id", params.appId);
  shortUrl.searchParams.set("client_secret", params.appSecret);
  shortUrl.searchParams.set("redirect_uri", params.redirectUri);
  shortUrl.searchParams.set("code", params.code);

  const shortToken = await metaFetchJson(shortUrl.toString(), metaTokenResponseSchema);

  const longUrl = new URL(`https://graph.facebook.com/${version}/oauth/access_token`);
  longUrl.searchParams.set("grant_type", "fb_exchange_token");
  longUrl.searchParams.set("client_id", params.appId);
  longUrl.searchParams.set("client_secret", params.appSecret);
  longUrl.searchParams.set("fb_exchange_token", shortToken.access_token);

  const longToken = await metaFetchJson(longUrl.toString(), metaTokenResponseSchema);
  const expiresAt = longToken.expires_in
    ? new Date(Date.now() + longToken.expires_in * 1000)
    : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

  return {
    accessToken: longToken.access_token,
    expiresAt,
  };
}

export async function fetchMetaUser(accessToken: string) {
  const version = getMetaGraphVersion();
  const url = new URL(`https://graph.facebook.com/${version}/me`);
  url.searchParams.set("fields", "id,name");
  url.searchParams.set("access_token", accessToken);
  return metaFetchJson(url.toString(), metaUserSchema);
}

export async function discoverAuthorizedPages(userAccessToken: string): Promise<DiscoveredMetaPage[]> {
  const version = getMetaGraphVersion();
  const url = new URL(`https://graph.facebook.com/${version}/me/accounts`);
  url.searchParams.set(
    "fields",
    "id,name,category,access_token,fan_count,followers_count,instagram_business_account{id,username,name,followers_count,media_count}",
  );
  url.searchParams.set("access_token", userAccessToken);

  const result = await metaFetchJson(url.toString(), metaAccountsResponseSchema);
  return result.data;
}
