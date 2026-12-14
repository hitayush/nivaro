import { describe, expect, it } from "vitest";
import { runDeterministicAudit } from "@/modules/audit-engine/engine";
import { aiAdvisorOutputSchema, buildSanitizedAuditPayload } from "./schemas";

describe("AI advisor schema & payload sanitization", () => {
  it("builds a clean JSON payload with no PII or tokens", () => {
    const deterministic = runDeterministicAudit({
      platform: "INSTAGRAM_PROFESSIONAL",
      windowDays: 30,
      followersCount: 4000,
      posts: [
        {
          id: "post_1",
          publishedAt: "2026-12-01T00:00:00Z",
          format: "REEL",
          captionExcerpt: "Demo reel caption",
          likes: 120,
          comments: 10,
          shares: 8,
          saves: 14,
          views: 2500,
          reach: 1900,
        },
      ],
    });

    const payload = buildSanitizedAuditPayload({
      platform: "INSTAGRAM_PROFESSIONAL",
      windowDays: 30,
      result: deterministic,
    });

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain("token");
    expect(serialized).not.toContain("email");
    expect(payload.overallScore).toBe(deterministic.overallScore);
  });

  it("validates structured Claude output and rejects missing fields", () => {
    const valid = aiAdvisorOutputSchema.safeParse({
      executiveSummary:
        "Engagement rate is 8.0% across analyzed Reels, while weekly posting cadence is below benchmark.",
      recommendations: [
        {
          priority: "HIGH",
          category: "Posting Cadence",
          title: "Increase weekly publishing frequency to 4 posts",
          rationale: "Current posting_cadence_weekly is well below the 4.5/wk benchmark.",
          actionSteps: ["Schedule 2 Reels and 2 Carousels per week"],
          evidenceMetricKeys: ["posting_cadence_weekly"],
          expectedImpact: "Higher consistent weekly reach",
        },
      ],
    });
    expect(valid.success).toBe(true);

    const invalid = aiAdvisorOutputSchema.safeParse({ executiveSummary: "Too short" });
    expect(invalid.success).toBe(false);
  });
});
