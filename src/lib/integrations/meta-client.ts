import { z } from "zod";
import { AppError } from "@/lib/errors";

export const META_REQUIRED_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "read_insights",
  "instagram_basic",
  "instagram_manage_insights",
  "ads_read",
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

const metaPagingSchema = z
  .object({
    next: z.string().url().optional(),
    cursors: z
      .object({
        before: z.string().optional(),
        after: z.string().optional(),
      })
      .optional(),
  })
  .optional();

const metaAccountsPageSchema = z.object({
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
  paging: metaPagingSchema,
});

const metaAdAccountsPageSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().min(1), // e.g. "act_1234567890"
      account_id: z.string().optional(),
      name: z.string().optional(),
      currency: z.string().optional(),
      account_status: z.number().optional(),
      timezone_name: z.string().optional(),
      amount_spent: z.string().optional(),
    }),
  ),
  paging: metaPagingSchema,
});

export type DiscoveredMetaPage = z.infer<typeof metaAccountsPageSchema>["data"][number];
export type DiscoveredMetaAdAccount = z.infer<typeof metaAdAccountsPageSchema>["data"][number];

const metaErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.number().optional(),
    error_subcode: z.number().optional(),
    type: z.string().optional(),
  }),
});

export interface MetaApiErrorDetails {
  code?: number;
  subcode?: number;
  status: number;
  message: string;
}

const META_RATE_LIMIT_CODES = new Set([4, 17, 32, 613, 80000, 80001, 80002, 80003, 80004]);

export function parseMetaErrorResponse(status: number, json: unknown): AppError {
  const parsedErr = metaErrorSchema.safeParse(json);
  const code = parsedErr.success ? parsedErr.data.error.code : undefined;
  const message = parsedErr.success
    ? parsedErr.data.error.message
    : `Meta Graph API request failed with status ${status}`;

  if (code === 190) {
    return new AppError("META_REAUTH_REQUIRED", "Meta authorization expired or was revoked", 409);
  }
  if (status === 429 || (code !== undefined && META_RATE_LIMIT_CODES.has(code))) {
    return new AppError(
      "META_RATE_LIMITED",
      "Meta API rate limit reached. Please retry shortly.",
      429,
    );
  }
  if (code === 10 || code === 200 || code === 294) {
    return new AppError("META_PERMISSION_DENIED", message, 403);
  }
  return new AppError("META_API_ERROR", message, 502);
}

export async function metaFetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  options?: { timeoutMs?: number },
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options?.timeoutMs ?? 20_000);

  try {
    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    const json: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      throw parseMetaErrorResponse(response.status, json);
    }

    return schema.parse(json);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new AppError("META_TIMEOUT", "Meta Graph API request timed out", 504);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function metaFetchAllPages<TItem>(params: {
  initialUrl: string;
  pageSchema: z.ZodType<{ data: TItem[]; paging?: { next?: string } }>;
  maxPages?: number;
  stopWhen?: (items: TItem[]) => boolean;
}): Promise<{ items: TItem[]; truncated: boolean; pagesFetched: number }> {
  const maxPages = params.maxPages ?? 10;
  const items: TItem[] = [];
  let nextUrl: string | undefined = params.initialUrl;
  let pagesFetched = 0;

  while (nextUrl && pagesFetched < maxPages) {
    const page: { data: TItem[]; paging?: { next?: string } } =
      await metaFetchJson(nextUrl, params.pageSchema);
    pagesFetched += 1;
    items.push(...page.data);

    if (params.stopWhen?.(page.data)) {
      return { items, truncated: false, pagesFetched };
    }

    const candidateNext: string | undefined = page.paging?.next;
    // Safety guard: only follow Meta Graph API HTTPS pagination URLs
    if (candidateNext && candidateNext.startsWith("https://graph.facebook.com/")) {
      nextUrl = candidateNext;
    } else {
      nextUrl = undefined;
    }
  }

  return {
    items,
    truncated: Boolean(nextUrl),
    pagesFetched,
  };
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
  url.searchParams.set("limit", "100");
  url.searchParams.set("access_token", userAccessToken);

  const result = await metaFetchAllPages({
    initialUrl: url.toString(),
    pageSchema: metaAccountsPageSchema,
    maxPages: 10,
  });
  return result.items;
}

export async function discoverAuthorizedAdAccounts(
  userAccessToken: string,
): Promise<DiscoveredMetaAdAccount[]> {
  const version = getMetaGraphVersion();
  const url = new URL(`https://graph.facebook.com/${version}/me/adaccounts`);
  url.searchParams.set(
    "fields",
    "id,account_id,name,currency,account_status,timezone_name,amount_spent",
  );
  url.searchParams.set("limit", "100");
  url.searchParams.set("access_token", userAccessToken);

  const result = await metaFetchAllPages({
    initialUrl: url.toString(),
    pageSchema: metaAdAccountsPageSchema,
    maxPages: 10,
  });
  return result.items;
}
