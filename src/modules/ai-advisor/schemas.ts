import { z } from "zod";
import type { DeterministicAuditResult } from "@/modules/audit-engine/types";

export const aiRecommendationItemSchema = z.object({
  priority: z.enum(["HIGH", "MEDIUM", "LOW"]),
  category: z.string().trim().min(2).max(60),
  title: z.string().trim().min(5).max(140),
  rationale: z.string().trim().min(10).max(600),
  actionSteps: z.array(z.string().trim().min(4).max(240)).min(1).max(5),
  evidenceMetricKeys: z.array(z.string().trim().min(1)).min(1).max(5),
  expectedImpact: z.string().trim().min(5).max(200),
});

export const aiAdvisorOutputSchema = z.object({
  executiveSummary: z.string().trim().min(20).max(800),
  recommendations: z.array(aiRecommendationItemSchema).min(1).max(6),
});

export type AiAdvisorOutput = z.infer<typeof aiAdvisorOutputSchema>;

export interface SanitizedAuditPromptInput {
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  windowDays: number;
  postsAnalyzedCount: number;
  overallScore: number;
  metrics: Array<{
    metricKey: string;
    label: string;
    value: number | null;
    unit: string;
    availabilityStatus: string;
  }>;
  scores: Array<{
    category: string;
    score: number;
    weight: number;
    rationaleSummary: string;
  }>;
  formatBreakdown: Record<string, number>;
  topPosts: Array<{
    format: string;
    totalInteractions: number;
    views: number | null;
    reach: number | null;
    captionExcerpt: string;
  }>;
}

export function buildSanitizedAuditPayload(params: {
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  windowDays: number;
  result: DeterministicAuditResult;
}): SanitizedAuditPromptInput {
  return {
    platform: params.platform,
    windowDays: params.windowDays,
    postsAnalyzedCount: params.result.postsAnalyzedCount,
    overallScore: params.result.overallScore,
    metrics: params.result.metrics.map((m) => ({
      metricKey: m.metricKey,
      label: m.label,
      value: m.value,
      unit: m.unit,
      availabilityStatus: m.availabilityStatus,
    })),
    scores: params.result.scores.map((s) => ({
      category: s.category,
      score: s.score,
      weight: s.weight,
      rationaleSummary: s.rationaleSummary,
    })),
    formatBreakdown: params.result.formatBreakdown,
    topPosts: params.result.topPosts.map((p) => ({
      format: p.format,
      totalInteractions: p.totalInteractions,
      views: p.views,
      reach: p.reach,
      captionExcerpt: p.captionExcerpt,
    })),
  };
}
