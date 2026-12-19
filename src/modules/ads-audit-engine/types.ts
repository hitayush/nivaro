import type { NormalizedAdInsightRow } from "@/lib/integrations/meta-ads-collector";

export type RoasFactorKey = "CTR" | "CVR" | "AOV" | "CPM";

export interface MonthlySpendPoint {
  month: string; // YYYY-MM
  spend: number;
  impressions: number;
  clicks: number;
  inlineLinkClicks: number | null;
  avgFrequency: number | null;
}

export interface CampaignSpendSummary {
  campaignId: string;
  campaignName: string;
  objective: string | null;
  classification: "LEAD" | "SALES" | "OTHER";
  spend: number;
  impressions: number;
  clicks: number;
  inlineLinkClicks: number | null;
  leads: number | null;
  costPerLead: number | null;
  purchases: number | null;
  purchaseValue: number | null;
  roas: number | null;
  avgFrequency: number | null;
}

export interface RoasPeriodMetrics {
  month: string; // YYYY-MM
  spend: number;
  impressions: number;
  clicks: number;
  purchases: number;
  revenue: number;
  roas: number;
  ctr: number; // clicks / impressions
  cvr: number; // purchases / clicks
  aov: number; // revenue / purchases
  cpm: number; // spend / impressions * 1000
  avgFrequency: number | null;
}

export interface RoasFactorContribution {
  factor: RoasFactorKey;
  label: string;
  previousValue: number;
  currentValue: number;
  percentChange: number;
  logContribution: number; // Δln contribution; sum across 4 factors === Δln(ROAS)
  shareOfDropPercent: number | null; // % of total drop when ROAS declined
}

export interface RoasOptimizationSuggestion {
  triggerMetric: RoasFactorKey | "FREQUENCY" | "TRACKING";
  title: string;
  rationale: string;
  actions: string[];
  ruleBased: true;
}

export interface RoasDiagnosisResult {
  status: "ANALYZED" | "NOT_TRACKED" | "INSUFFICIENT_PERIODS" | "NO_SALES_CAMPAIGNS";
  summary: string;
  previousPeriod: RoasPeriodMetrics | null;
  currentPeriod: RoasPeriodMetrics | null;
  roasDeltaPercent: number | null;
  totalLogChange: number | null;
  factors: RoasFactorContribution[];
  primaryDriver: RoasFactorKey | null;
  suggestions: RoasOptimizationSuggestion[];
  monthlySeries: RoasPeriodMetrics[];
}

export interface AdsAuditReport {
  adAccountId: string;
  currency: string;
  since: string;
  until: string;
  truncated: boolean;
  // Question 1: Ad spend in the last 3 months
  spendSummary: {
    totalSpend: number | null;
    monthly: MonthlySpendPoint[];
    topCampaigns: CampaignSpendSummary[];
    dailyPointCount: number;
  };
  // Question 2: Click counts on lead ads
  leadPerformance: {
    status: "AVAILABLE" | "NO_LEAD_CAMPAIGNS";
    campaignCount: number;
    totalSpend: number | null;
    totalClicks: number | null;
    totalInlineLinkClicks: number | null;
    totalLeads: number | null;
    costPerLead: number | null;
    campaigns: CampaignSpendSummary[];
  };
  // Question 3: Click frequency (both clicks over time and Meta ad frequency)
  clickFrequency: {
    status: "AVAILABLE" | "INSUFFICIENT_DATA";
    totalClicks: number | null;
    totalInlineLinkClicks: number | null;
    activeDays: number;
    clicksPerDay: number | null;
    clicksPerWeek: number | null;
    avgMetaFrequency: number | null;
    maxDailyMetaFrequency: number | null;
    highFrequencyWarning: boolean;
    daily: Array<{
      date: string;
      spend: number | null;
      clicks: number | null;
      inlineLinkClicks: number | null;
      frequency: number | null;
    }>;
  };
  // Question 4: Sales campaigns ROAS drop diagnosis
  roasDiagnosis: RoasDiagnosisResult;
}

export interface AdsAuditEngineInput {
  adAccountId: string;
  currency: string;
  since: string;
  until: string;
  truncated: boolean;
  dailyAccountInsights: NormalizedAdInsightRow[];
  monthlyCampaignInsights: NormalizedAdInsightRow[];
}
