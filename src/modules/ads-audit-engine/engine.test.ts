import { describe, expect, it } from "vitest";
import { runAdsAuditEngine } from "./engine";
import type { NormalizedAdInsightRow } from "@/lib/integrations/meta-ads-collector";

function makeRow(overrides: Partial<NormalizedAdInsightRow>): NormalizedAdInsightRow {
  return {
    dateStart: "2026-10-01",
    dateStop: "2026-10-31",
    campaignId: null,
    campaignName: null,
    objective: null,
    spend: null,
    impressions: null,
    reach: null,
    clicks: null,
    inlineLinkClicks: null,
    frequency: null,
    cpm: null,
    ctr: null,
    leads: null,
    purchases: null,
    purchaseValue: null,
    reportedRoas: null,
    ...overrides,
  };
}

describe("runAdsAuditEngine", () => {
  it("answers all 4 paid MVP questions and decomposes ROAS drop exactly", () => {
    const daily: NormalizedAdInsightRow[] = [
      makeRow({
        dateStart: "2026-10-10",
        dateStop: "2026-10-10",
        spend: 500,
        impressions: 50_000,
        clicks: 1000,
        inlineLinkClicks: 750,
        frequency: 1.8,
      }),
      makeRow({
        dateStart: "2026-11-10",
        dateStop: "2026-11-10",
        spend: 700,
        impressions: 50_000,
        clicks: 800,
        inlineLinkClicks: 600,
        frequency: 3.4,
      }),
    ];

    const monthlyCampaigns: NormalizedAdInsightRow[] = [
      // Lead campaign
      makeRow({
        dateStart: "2026-10-01",
        dateStop: "2026-10-31",
        campaignId: "c_lead",
        campaignName: "Q4 Lead Gen",
        objective: "OUTCOME_LEADS",
        spend: 200,
        impressions: 20_000,
        clicks: 400,
        inlineLinkClicks: 300,
        leads: 20,
        frequency: 2.0,
      }),
      // Sales campaign — October (ROAS = 4000 / 1000 = 4.0)
      makeRow({
        dateStart: "2026-10-01",
        dateStop: "2026-10-31",
        campaignId: "c_sales",
        campaignName: "Q4 Sales",
        objective: "OUTCOME_SALES",
        spend: 1000,
        impressions: 100_000,
        clicks: 2000,
        purchases: 40,
        purchaseValue: 4000,
        frequency: 2.1,
      }),
      // Sales campaign — November (CPM spiked & CTR dropped; ROAS = 2500 / 1250 = 2.0)
      makeRow({
        dateStart: "2026-11-01",
        dateStop: "2026-11-30",
        campaignId: "c_sales",
        campaignName: "Q4 Sales",
        objective: "OUTCOME_SALES",
        spend: 1250,
        impressions: 80_000,
        clicks: 1200,
        purchases: 25,
        purchaseValue: 2500,
        frequency: 3.5,
      }),
    ];

    const report = runAdsAuditEngine({
      adAccountId: "act_12345",
      currency: "USD",
      since: "2026-10-01",
      until: "2026-12-01",
      truncated: false,
      dailyAccountInsights: daily,
      monthlyCampaignInsights: monthlyCampaigns,
    });

    // Q1: 3-month spend
    expect(report.spendSummary.totalSpend).toBe(1200);
    expect(report.spendSummary.monthly).toHaveLength(2);

    // Q2: Lead clicks & CPL
    expect(report.leadPerformance.status).toBe("AVAILABLE");
    expect(report.leadPerformance.totalClicks).toBe(400);
    expect(report.leadPerformance.totalLeads).toBe(20);
    expect(report.leadPerformance.costPerLead).toBe(10);

    // Q3: Click frequency (both clicks/day & Meta frequency)
    expect(report.clickFrequency.clicksPerDay).toBe(900);
    expect(report.clickFrequency.avgMetaFrequency).toBe(2.6);

    // Q4: Exact ROAS log decomposition sums to Δln(ROAS)
    expect(report.roasDiagnosis.status).toBe("ANALYZED");
    expect(report.roasDiagnosis.roasDeltaPercent).toBe(-50);
    const sumContributions = report.roasDiagnosis.factors.reduce(
      (sum, f) => sum + f.logContribution,
      0,
    );
    expect(sumContributions).toBeCloseTo(report.roasDiagnosis.totalLogChange!, 4);
    expect(report.roasDiagnosis.suggestions.length).toBeGreaterThan(0);
  });

  it("marks ROAS as NOT_TRACKED when purchase values are absent instead of showing 0", () => {
    const report = runAdsAuditEngine({
      adAccountId: "act_999",
      currency: "INR",
      since: "2026-10-01",
      until: "2026-12-01",
      truncated: false,
      dailyAccountInsights: [],
      monthlyCampaignInsights: [
        makeRow({
          dateStart: "2026-10-01",
          dateStop: "2026-10-31",
          campaignId: "c_sales_no_pixel",
          campaignName: "Sales No Pixel",
          objective: "OUTCOME_SALES",
          spend: 5000,
          impressions: 200_000,
          clicks: 3000,
          purchases: null,
          purchaseValue: null,
        }),
      ],
    });

    expect(report.roasDiagnosis.status).toBe("NOT_TRACKED");
    expect(report.roasDiagnosis.roasDeltaPercent).toBeNull();
    expect(report.leadPerformance.status).toBe("NO_LEAD_CAMPAIGNS");
  });
});
