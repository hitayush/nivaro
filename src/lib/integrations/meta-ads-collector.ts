import { z } from "zod";
import { getMetaGraphVersion, metaFetchAllPages } from "@/lib/integrations/meta-client";

const metaPagingSchema = z
  .object({
    next: z.string().url().optional(),
  })
  .optional();

const actionEntrySchema = z.object({
  action_type: z.string(),
  value: z.string(),
});

const campaignSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  objective: z.string().optional(),
  status: z.string().optional(),
  effective_status: z.string().optional(),
});

const campaignsPageSchema = z.object({
  data: z.array(campaignSchema),
  paging: metaPagingSchema,
});

const insightRowSchema = z.object({
  date_start: z.string(),
  date_stop: z.string(),
  campaign_id: z.string().optional(),
  campaign_name: z.string().optional(),
  objective: z.string().optional(),
  spend: z.string().optional(),
  impressions: z.string().optional(),
  reach: z.string().optional(),
  clicks: z.string().optional(),
  inline_link_clicks: z.string().optional(),
  frequency: z.string().optional(),
  cpm: z.string().optional(),
  ctr: z.string().optional(),
  actions: z.array(actionEntrySchema).optional(),
  action_values: z.array(actionEntrySchema).optional(),
  purchase_roas: z.array(actionEntrySchema).optional(),
});

const insightsPageSchema = z.object({
  data: z.array(insightRowSchema),
  paging: metaPagingSchema,
});

export type MetaCampaignRecord = z.infer<typeof campaignSchema>;
export type MetaInsightRow = z.infer<typeof insightRowSchema>;

export interface NormalizedAdInsightRow {
  dateStart: string;
  dateStop: string;
  campaignId: string | null;
  campaignName: string | null;
  objective: string | null;
  spend: number | null;
  impressions: number | null;
  reach: number | null;
  clicks: number | null;
  inlineLinkClicks: number | null;
  frequency: number | null;
  cpm: number | null;
  ctr: number | null;
  leads: number | null;
  purchases: number | null;
  purchaseValue: number | null;
  reportedRoas: number | null;
}

export interface MetaAdsAccountSnapshot {
  adAccountId: string;
  since: string;
  until: string;
  campaigns: MetaCampaignRecord[];
  dailyAccountInsights: NormalizedAdInsightRow[];
  monthlyCampaignInsights: NormalizedAdInsightRow[];
  truncated: boolean;
}

function toFiniteNumber(raw?: string): number | null {
  if (raw === undefined || raw === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

// Pick the highest-priority matching action_type to prevent double counting Meta's overlapping aliases.
const LEAD_ACTION_PRIORITY = [
  "lead",
  "onsite_conversion.lead_grouped",
  "offsite_conversion.fb_pixel_lead",
  "leadgen_grouped",
] as const;

const PURCHASE_ACTION_PRIORITY = [
  "omni_purchase",
  "purchase",
  "offsite_conversion.fb_pixel_purchase",
  "onsite_web_purchase",
] as const;

function pickActionValue(
  entries: Array<{ action_type: string; value: string }> | undefined,
  priority: readonly string[],
): number | null {
  if (!entries || entries.length === 0) return null;
  for (const key of priority) {
    const match = entries.find((e) => e.action_type === key);
    if (match) {
      const val = toFiniteNumber(match.value);
      if (val !== null) return val;
    }
  }
  return null;
}

export function normalizeInsightRow(
  row: MetaInsightRow,
  campaignObjectiveMap: Map<string, string>,
): NormalizedAdInsightRow {
  const campaignId = row.campaign_id ?? null;
  const resolvedObjective =
    row.objective ?? (campaignId ? (campaignObjectiveMap.get(campaignId) ?? null) : null);

  return {
    dateStart: row.date_start,
    dateStop: row.date_stop,
    campaignId,
    campaignName: row.campaign_name ?? null,
    objective: resolvedObjective,
    spend: toFiniteNumber(row.spend),
    impressions: toFiniteNumber(row.impressions),
    reach: toFiniteNumber(row.reach),
    clicks: toFiniteNumber(row.clicks),
    inlineLinkClicks: toFiniteNumber(row.inline_link_clicks),
    frequency: toFiniteNumber(row.frequency),
    cpm: toFiniteNumber(row.cpm),
    ctr: toFiniteNumber(row.ctr),
    leads: pickActionValue(row.actions, LEAD_ACTION_PRIORITY),
    purchases: pickActionValue(row.actions, PURCHASE_ACTION_PRIORITY),
    purchaseValue: pickActionValue(row.action_values, PURCHASE_ACTION_PRIORITY),
    reportedRoas: pickActionValue(row.purchase_roas, PURCHASE_ACTION_PRIORITY),
  };
}

function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function normalizeAdAccountId(rawId: string): string {
  const trimmed = rawId.trim();
  return trimmed.startsWith("act_") ? trimmed : `act_${trimmed}`;
}

export async function collectMetaAdsSnapshot(params: {
  adAccountId: string;
  accessToken: string;
  windowStart: Date;
  windowEnd: Date;
}): Promise<MetaAdsAccountSnapshot> {
  const version = getMetaGraphVersion();
  const actId = normalizeAdAccountId(params.adAccountId);
  const since = formatDateIso(params.windowStart);
  const until = formatDateIso(params.windowEnd);
  const timeRange = JSON.stringify({ since, until });

  // 1. Fetch campaigns for accurate lead vs sales objective classification
  const campaignsUrl = new URL(`https://graph.facebook.com/${version}/${actId}/campaigns`);
  campaignsUrl.searchParams.set("fields", "id,name,objective,status,effective_status");
  campaignsUrl.searchParams.set("limit", "200");
  campaignsUrl.searchParams.set("access_token", params.accessToken);

  const campaignsResult = await metaFetchAllPages({
    initialUrl: campaignsUrl.toString(),
    pageSchema: campaignsPageSchema,
    maxPages: 5,
  });

  const campaignObjectiveMap = new Map<string, string>();
  for (const c of campaignsResult.items) {
    if (c.objective) {
      campaignObjectiveMap.set(c.id, c.objective);
    }
  }

  // 2. Daily account-level insights for spend trend and click frequency (clicks/day & Meta frequency)
  const dailyUrl = new URL(`https://graph.facebook.com/${version}/${actId}/insights`);
  dailyUrl.searchParams.set(
    "fields",
    "date_start,date_stop,spend,impressions,reach,clicks,inline_link_clicks,frequency,cpm,ctr,actions,action_values,purchase_roas",
  );
  dailyUrl.searchParams.set("time_increment", "1");
  dailyUrl.searchParams.set("time_range", timeRange);
  dailyUrl.searchParams.set("limit", "200");
  dailyUrl.searchParams.set("access_token", params.accessToken);

  const dailyResult = await metaFetchAllPages({
    initialUrl: dailyUrl.toString(),
    pageSchema: insightsPageSchema,
    maxPages: 5,
  });

  // 3. Monthly campaign-level insights for spend breakdown, lead ads, and MoM ROAS decomposition
  const monthlyUrl = new URL(`https://graph.facebook.com/${version}/${actId}/insights`);
  monthlyUrl.searchParams.set(
    "fields",
    "date_start,date_stop,campaign_id,campaign_name,objective,spend,impressions,reach,clicks,inline_link_clicks,frequency,cpm,ctr,actions,action_values,purchase_roas",
  );
  monthlyUrl.searchParams.set("level", "campaign");
  monthlyUrl.searchParams.set("time_increment", "monthly");
  monthlyUrl.searchParams.set("time_range", timeRange);
  monthlyUrl.searchParams.set("limit", "200");
  monthlyUrl.searchParams.set("access_token", params.accessToken);

  const monthlyResult = await metaFetchAllPages({
    initialUrl: monthlyUrl.toString(),
    pageSchema: insightsPageSchema,
    maxPages: 10,
  });

  return {
    adAccountId: actId,
    since,
    until,
    campaigns: campaignsResult.items,
    dailyAccountInsights: dailyResult.items.map((r) => normalizeInsightRow(r, campaignObjectiveMap)),
    monthlyCampaignInsights: monthlyResult.items.map((r) =>
      normalizeInsightRow(r, campaignObjectiveMap),
    ),
    truncated: campaignsResult.truncated || dailyResult.truncated || monthlyResult.truncated,
  };
}
