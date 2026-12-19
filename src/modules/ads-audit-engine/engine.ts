import type { NormalizedAdInsightRow } from "@/lib/integrations/meta-ads-collector";
import type {
  AdsAuditEngineInput,
  AdsAuditReport,
  CampaignSpendSummary,
  MonthlySpendPoint,
  RoasDiagnosisResult,
  RoasFactorContribution,
  RoasFactorKey,
  RoasOptimizationSuggestion,
  RoasPeriodMetrics,
} from "./types";

function round(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function sumNullable(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((sum, v) => sum + v, 0);
}

function avgNullable(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((sum, v) => sum + v, 0) / valid.length;
}

function classifyCampaign(
  objective: string | null,
  hasLeads: boolean,
  hasPurchases: boolean,
): "LEAD" | "SALES" | "OTHER" {
  const upper = (objective ?? "").toUpperCase();
  if (upper.includes("LEAD")) return "LEAD";
  if (
    upper.includes("SALES") ||
    upper.includes("CONVERSION") ||
    upper.includes("CATALOG") ||
    upper.includes("PURCHASE")
  ) {
    return "SALES";
  }
  if (hasPurchases) return "SALES";
  if (hasLeads) return "LEAD";
  return "OTHER";
}

function buildSuggestions(
  factors: RoasFactorContribution[],
  current: RoasPeriodMetrics,
  roasDropped: boolean,
): RoasOptimizationSuggestion[] {
  const suggestions: RoasOptimizationSuggestion[] = [];
  const byFactor = new Map(factors.map((f) => [f.factor, f]));

  const cpm = byFactor.get("CPM");
  const ctr = byFactor.get("CTR");
  const cvr = byFactor.get("CVR");
  const aov = byFactor.get("AOV");

  if (current.avgFrequency !== null && current.avgFrequency >= 3) {
    suggestions.push({
      triggerMetric: "FREQUENCY",
      title: `Audience fatigue risk (frequency ${round(current.avgFrequency, 2)})`,
      rationale: `Average Meta frequency reached ${round(current.avgFrequency, 2)} in ${current.month}, above the 3.0 threshold often associated with creative saturation.`,
      actions: [
        "Refresh top-spending ad creatives and test new opening hooks or formats (e.g., Reels).",
        "Broaden targeting or exclude recent converters/engagers to reduce repeat exposure.",
      ],
      ruleBased: true,
    });
  }

  if (roasDropped && cpm && cpm.logContribution < -0.02) {
    suggestions.push({
      triggerMetric: "CPM",
      title: "CPM increased — review auction pressure & audience size",
      rationale: `CPM rose ${round(cpm.percentChange, 1)}% (${round(cpm.previousValue, 2)} → ${round(cpm.currentValue, 2)}), reducing ROAS efficiency.`,
      actions: [
        "Broaden or refresh overlapping ad sets competing in the same audience auction.",
        "Test Advantage+ placements or lower-cost inventory (Reels/Stories) to reduce delivery cost.",
      ],
      ruleBased: true,
    });
  }

  if (roasDropped && ctr && ctr.logContribution < -0.02) {
    suggestions.push({
      triggerMetric: "CTR",
      title: "CTR declined — creative fatigue or weak hook",
      rationale: `CTR fell ${round(Math.abs(ctr.percentChange), 1)}% (${round(ctr.previousValue * 100, 2)}% → ${round(ctr.currentValue * 100, 2)}%).`,
      actions: [
        "Pause lowest-CTR ads and launch 2–3 new creative variations with sharper value propositions.",
        "Tighten the first 3 seconds of video/Reels ads and align copy directly with audience intent.",
      ],
      ruleBased: true,
    });
  }

  if (roasDropped && cvr && cvr.logContribution < -0.02) {
    suggestions.push({
      triggerMetric: "CVR",
      title: "Conversion rate dropped — audit landing page, offer & tracking",
      rationale: `CVR fell ${round(Math.abs(cvr.percentChange), 1)}% (${round(cvr.previousValue * 100, 2)}% → ${round(cvr.currentValue * 100, 2)}%).`,
      actions: [
        "Check landing page load speed, mobile checkout UX, and message match with the ad.",
        "Verify Meta Pixel / Conversions API Purchase event deduplication and match quality.",
      ],
      ruleBased: true,
    });
  }

  if (roasDropped && aov && aov.logContribution < -0.02) {
    suggestions.push({
      triggerMetric: "AOV",
      title: "Average order value dropped — strengthen cart value",
      rationale: `AOV declined ${round(Math.abs(aov.percentChange), 1)}% (${round(aov.previousValue, 2)} → ${round(aov.currentValue, 2)}).`,
      actions: [
        "Introduce product bundles, tiered discounts, or free-shipping thresholds.",
        "Add post-click upsells or cross-sells on the cart and checkout pages.",
      ],
      ruleBased: true,
    });
  }

  return suggestions;
}

function diagnoseSalesRoas(
  rows: NormalizedAdInsightRow[],
  campaigns: CampaignSpendSummary[],
): RoasDiagnosisResult {
  const salesCampaignIds = new Set(
    campaigns.filter((c) => c.classification === "SALES").map((c) => c.campaignId),
  );

  if (salesCampaignIds.size === 0) {
    return {
      status: "NO_SALES_CAMPAIGNS",
      summary: "No sales or conversion campaigns were found in the selected 3-month window.",
      previousPeriod: null,
      currentPeriod: null,
      roasDeltaPercent: null,
      totalLogChange: null,
      factors: [],
      primaryDriver: null,
      suggestions: [],
      monthlySeries: [],
    };
  }

  const salesRows = rows.filter((r) => r.campaignId && salesCampaignIds.has(r.campaignId));
  const anyValueTracked = salesRows.some((r) => r.purchaseValue !== null && r.purchaseValue > 0);
  const anyPurchasesTracked = salesRows.some((r) => r.purchases !== null && r.purchases > 0);

  if (!anyValueTracked || !anyPurchasesTracked) {
    return {
      status: "NOT_TRACKED",
      summary:
        "Purchase conversions with revenue values are not tracked on this ad account (Pixel / Conversions API value required to calculate ROAS).",
      previousPeriod: null,
      currentPeriod: null,
      roasDeltaPercent: null,
      totalLogChange: null,
      factors: [],
      primaryDriver: null,
      suggestions: [
        {
          triggerMetric: "TRACKING",
          title: "Enable purchase value tracking in Meta Pixel / Conversions API",
          rationale:
            "Without purchase values, ROAS cannot be computed deterministically and is shown as Not Tracked rather than 0.",
          actions: [
            "Configure the Purchase event with value and currency parameters in Meta Pixel and CAPI.",
            "Verify incoming events in Meta Events Manager before re-running the audit.",
          ],
          ruleBased: true,
        },
      ],
      monthlySeries: [],
    };
  }

  // Group sales rows by month (YYYY-MM)
  const byMonth = new Map<string, NormalizedAdInsightRow[]>();
  for (const row of salesRows) {
    const month = row.dateStart.slice(0, 7);
    const list = byMonth.get(month) ?? [];
    list.push(row);
    byMonth.set(month, list);
  }

  const monthlySeries: RoasPeriodMetrics[] = [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, mRows]) => {
      const spend = sumNullable(mRows.map((r) => r.spend)) ?? 0;
      const impressions = sumNullable(mRows.map((r) => r.impressions)) ?? 0;
      const clicks = sumNullable(mRows.map((r) => r.clicks)) ?? 0;
      const purchases = sumNullable(mRows.map((r) => r.purchases)) ?? 0;
      const revenue = sumNullable(mRows.map((r) => r.purchaseValue)) ?? 0;
      const avgFrequency = avgNullable(mRows.map((r) => r.frequency));

      if (spend <= 0 || impressions <= 0 || clicks <= 0 || purchases <= 0 || revenue <= 0) {
        return null;
      }

      return {
        month,
        spend: round(spend, 2),
        impressions,
        clicks,
        purchases,
        revenue: round(revenue, 2),
        roas: round(revenue / spend, 4),
        ctr: clicks / impressions,
        cvr: purchases / clicks,
        aov: revenue / purchases,
        cpm: (spend / impressions) * 1000,
        avgFrequency: avgFrequency !== null ? round(avgFrequency, 2) : null,
      };
    })
    .filter((entry): entry is RoasPeriodMetrics => entry !== null);

  if (monthlySeries.length < 2) {
    return {
      status: "INSUFFICIENT_PERIODS",
      summary:
        "At least two months with positive spend, clicks, purchases, and revenue are required to diagnose a month-over-month ROAS change.",
      previousPeriod: null,
      currentPeriod: monthlySeries[0] ?? null,
      roasDeltaPercent: null,
      totalLogChange: null,
      factors: [],
      primaryDriver: null,
      suggestions: [],
      monthlySeries,
    };
  }

  const previous = monthlySeries[monthlySeries.length - 2]!;
  const current = monthlySeries[monthlySeries.length - 1]!;

  // Exact log decomposition:
  // ROAS = 1000 * CTR * CVR * AOV / CPM
  // Δln(ROAS) = Δln(CTR) + Δln(CVR) + Δln(AOV) - Δln(CPM)
  const totalLogChange = Math.log(current.roas / previous.roas);
  const ctrLog = Math.log(current.ctr / previous.ctr);
  const cvrLog = Math.log(current.cvr / previous.cvr);
  const aovLog = Math.log(current.aov / previous.aov);
  const cpmLog = -Math.log(current.cpm / previous.cpm);

  const roasDeltaPercent = round(((current.roas - previous.roas) / previous.roas) * 100, 2);
  const roasDropped = totalLogChange < 0;

  const pct = (prevVal: number, currVal: number) =>
    prevVal > 0 ? round(((currVal - prevVal) / prevVal) * 100, 2) : 0;

  const shareOfDrop = (logContribution: number): number | null => {
    if (!roasDropped || totalLogChange === 0) return null;
    // Percentage contribution toward the decline (negative log change = pushes ROAS down).
    return round((logContribution / totalLogChange) * 100, 1);
  };

  const factors: RoasFactorContribution[] = [
    {
      factor: "CTR",
      label: "Click-Through Rate (CTR)",
      previousValue: round(previous.ctr, 6),
      currentValue: round(current.ctr, 6),
      percentChange: pct(previous.ctr, current.ctr),
      logContribution: round(ctrLog, 6),
      shareOfDropPercent: shareOfDrop(ctrLog),
    },
    {
      factor: "CVR",
      label: "Conversion Rate (CVR)",
      previousValue: round(previous.cvr, 6),
      currentValue: round(current.cvr, 6),
      percentChange: pct(previous.cvr, current.cvr),
      logContribution: round(cvrLog, 6),
      shareOfDropPercent: shareOfDrop(cvrLog),
    },
    {
      factor: "AOV",
      label: "Average Order Value (AOV)",
      previousValue: round(previous.aov, 2),
      currentValue: round(current.aov, 2),
      percentChange: pct(previous.aov, current.aov),
      logContribution: round(aovLog, 6),
      shareOfDropPercent: shareOfDrop(aovLog),
    },
    {
      factor: "CPM",
      label: "Cost per 1,000 Impressions (CPM)",
      previousValue: round(previous.cpm, 2),
      currentValue: round(current.cpm, 2),
      percentChange: pct(previous.cpm, current.cpm),
      logContribution: round(cpmLog, 6),
      shareOfDropPercent: shareOfDrop(cpmLog),
    },
  ];

  // Identify the strongest downward driver (or strongest overall driver if ROAS rose)
  const sorted = [...factors].sort((a, b) =>
    roasDropped ? a.logContribution - b.logContribution : b.logContribution - a.logContribution,
  );
  const primaryDriver: RoasFactorKey | null = sorted[0]?.factor ?? null;

  const summary = roasDropped
    ? `ROAS fell ${Math.abs(roasDeltaPercent)}% from ${round(previous.roas, 2)}x (${previous.month}) to ${round(current.roas, 2)}x (${current.month}). Primary driver: ${sorted[0]?.label ?? "unknown"}.`
    : `ROAS improved ${roasDeltaPercent}% from ${round(previous.roas, 2)}x (${previous.month}) to ${round(current.roas, 2)}x (${current.month}). Primary contributor: ${sorted[0]?.label ?? "unknown"}.`;

  return {
    status: "ANALYZED",
    summary,
    previousPeriod: previous,
    currentPeriod: current,
    roasDeltaPercent,
    totalLogChange: round(totalLogChange, 6),
    factors,
    primaryDriver,
    suggestions: buildSuggestions(factors, current, roasDropped),
    monthlySeries,
  };
}

export function runAdsAuditEngine(input: AdsAuditEngineInput): AdsAuditReport {
  const daily = input.dailyAccountInsights;
  const monthlyCampaignRows = input.monthlyCampaignInsights;

  // Aggregate campaigns across the 3-month window
  const campaignMap = new Map<string, NormalizedAdInsightRow[]>();
  for (const row of monthlyCampaignRows) {
    if (!row.campaignId) continue;
    const list = campaignMap.get(row.campaignId) ?? [];
    list.push(row);
    campaignMap.set(row.campaignId, list);
  }

  const campaigns: CampaignSpendSummary[] = [...campaignMap.entries()]
    .map(([campaignId, rows]) => {
      const sample = rows[0]!;
      const spend = sumNullable(rows.map((r) => r.spend)) ?? 0;
      const impressions = sumNullable(rows.map((r) => r.impressions)) ?? 0;
      const clicks = sumNullable(rows.map((r) => r.clicks)) ?? 0;
      const inlineLinkClicks = sumNullable(rows.map((r) => r.inlineLinkClicks));
      const leads = sumNullable(rows.map((r) => r.leads));
      const purchases = sumNullable(rows.map((r) => r.purchases));
      const purchaseValue = sumNullable(rows.map((r) => r.purchaseValue));
      const avgFrequency = avgNullable(rows.map((r) => r.frequency));
      const classification = classifyCampaign(
        sample.objective,
        leads !== null && leads > 0,
        purchases !== null && purchases > 0,
      );

      return {
        campaignId,
        campaignName: sample.campaignName ?? campaignId,
        objective: sample.objective,
        classification,
        spend: round(spend, 2),
        impressions,
        clicks,
        inlineLinkClicks,
        leads,
        costPerLead: leads !== null && leads > 0 ? round(spend / leads, 2) : null,
        purchases,
        purchaseValue: purchaseValue !== null ? round(purchaseValue, 2) : null,
        roas: purchaseValue !== null && spend > 0 ? round(purchaseValue / spend, 2) : null,
        avgFrequency: avgFrequency !== null ? round(avgFrequency, 2) : null,
      };
    })
    .sort((a, b) => b.spend - a.spend);

  // Q1: Monthly spend series (prefer daily account totals when available, fallback to campaign rows)
  const monthlyMap = new Map<string, NormalizedAdInsightRow[]>();
  const spendSource = daily.length > 0 ? daily : monthlyCampaignRows;
  for (const row of spendSource) {
    const month = row.dateStart.slice(0, 7);
    const list = monthlyMap.get(month) ?? [];
    list.push(row);
    monthlyMap.set(month, list);
  }

  const monthly: MonthlySpendPoint[] = [...monthlyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, rows]) => {
      const freq = avgNullable(rows.map((r) => r.frequency));
      return {
        month,
        spend: round(sumNullable(rows.map((r) => r.spend)) ?? 0, 2),
        impressions: sumNullable(rows.map((r) => r.impressions)) ?? 0,
        clicks: sumNullable(rows.map((r) => r.clicks)) ?? 0,
        inlineLinkClicks: sumNullable(rows.map((r) => r.inlineLinkClicks)),
        avgFrequency: freq !== null ? round(freq, 2) : null,
      };
    });

  const totalSpendRaw = sumNullable(spendSource.map((r) => r.spend));
  const totalSpend = totalSpendRaw !== null ? round(totalSpendRaw, 2) : null;

  // Q2: Lead ads click counts & CPL
  const leadCampaigns = campaigns.filter((c) => c.classification === "LEAD");
  const leadSpend =
    leadCampaigns.length > 0 ? round(leadCampaigns.reduce((s, c) => s + c.spend, 0), 2) : null;
  const leadClicks =
    leadCampaigns.length > 0 ? leadCampaigns.reduce((s, c) => s + c.clicks, 0) : null;
  const leadInlineLinkClicks =
    leadCampaigns.length > 0
      ? sumNullable(leadCampaigns.map((c) => c.inlineLinkClicks))
      : null;
  const leadCount =
    leadCampaigns.length > 0 ? sumNullable(leadCampaigns.map((c) => c.leads)) : null;

  // Q3: Click frequency (both clicks/day-wk and Meta frequency metric)
  const totalClicks = sumNullable(daily.map((d) => d.clicks));
  const totalInlineLinkClicks = sumNullable(daily.map((d) => d.inlineLinkClicks));
  const activeDays = daily.length;
  const avgMetaFreq = avgNullable(daily.map((d) => d.frequency));
  const validFreqs = daily.map((d) => d.frequency).filter((f): f is number => f !== null);
  const maxDailyMetaFrequency = validFreqs.length > 0 ? round(Math.max(...validFreqs), 2) : null;

  // Q4: Sales campaign ROAS drop diagnosis
  const roasDiagnosis = diagnoseSalesRoas(monthlyCampaignRows, campaigns);

  return {
    adAccountId: input.adAccountId,
    currency: input.currency,
    since: input.since,
    until: input.until,
    truncated: input.truncated,
    spendSummary: {
      totalSpend,
      monthly,
      topCampaigns: campaigns.slice(0, 15),
      dailyPointCount: daily.length,
    },
    leadPerformance: {
      status: leadCampaigns.length > 0 ? "AVAILABLE" : "NO_LEAD_CAMPAIGNS",
      campaignCount: leadCampaigns.length,
      totalSpend: leadSpend,
      totalClicks: leadClicks,
      totalInlineLinkClicks: leadInlineLinkClicks,
      totalLeads: leadCount,
      costPerLead:
        leadSpend !== null && leadCount !== null && leadCount > 0
          ? round(leadSpend / leadCount, 2)
          : null,
      campaigns: leadCampaigns,
    },
    clickFrequency: {
      status: activeDays > 0 && totalClicks !== null ? "AVAILABLE" : "INSUFFICIENT_DATA",
      totalClicks,
      totalInlineLinkClicks,
      activeDays,
      clicksPerDay: activeDays > 0 && totalClicks !== null ? round(totalClicks / activeDays, 2) : null,
      clicksPerWeek:
        activeDays > 0 && totalClicks !== null ? round((totalClicks / activeDays) * 7, 2) : null,
      avgMetaFrequency: avgMetaFreq !== null ? round(avgMetaFreq, 2) : null,
      maxDailyMetaFrequency,
      highFrequencyWarning: avgMetaFreq !== null && avgMetaFreq >= 3,
      daily: daily.map((d) => ({
        date: d.dateStart,
        spend: d.spend,
        clicks: d.clicks,
        inlineLinkClicks: d.inlineLinkClicks,
        frequency: d.frequency !== null ? round(d.frequency, 2) : null,
      })),
    },
    roasDiagnosis,
  };
}
