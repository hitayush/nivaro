import { describe, expect, it } from "vitest";
import { runDeterministicAudit } from "./engine";
import type { AuditEngineInput } from "./types";

describe("runDeterministicAudit", () => {
  it("computes deterministic metrics and weighted scores reproducibly", () => {
    const input: AuditEngineInput = {
      platform: "INSTAGRAM_PROFESSIONAL",
      windowDays: 28,
      followersCount: 10_000,
      posts: [
        {
          id: "p1",
          publishedAt: "2026-12-01T10:00:00Z",
          format: "REEL",
          captionExcerpt: "How we audited 50 accounts",
          likes: 420,
          comments: 35,
          shares: 40,
          saves: 65,
          views: 12_400,
          reach: 8_200,
        },
        {
          id: "p2",
          publishedAt: "2026-12-04T10:00:00Z",
          format: "CAROUSEL",
          captionExcerpt: "5 tips for retention",
          likes: 310,
          comments: 22,
          shares: 18,
          saves: 50,
          views: 6_800,
          reach: 5_400,
        },
        {
          id: "p3",
          publishedAt: "2026-12-08T10:00:00Z",
          format: "IMAGE",
          captionExcerpt: "Behind the scenes",
          likes: 180,
          comments: 12,
          shares: 5,
          saves: 13,
          views: 3_200,
          reach: 2_800,
        },
      ],
    };

    const run1 = runDeterministicAudit(input);
    const run2 = runDeterministicAudit(input);

    expect(run1).toEqual(run2);
    expect(run1.postsAnalyzedCount).toBe(3);
    expect(run1.overallScore).toBeGreaterThan(0);
    expect(run1.overallScore).toBeLessThanOrEqual(100);

    const engagementMetric = run1.metrics.find((m) => m.metricKey === "engagement_rate");
    expect(engagementMetric?.availabilityStatus).toBe("AVAILABLE");
    expect(engagementMetric?.value).toBeGreaterThan(0);

    expect(run1.topPosts[0]?.id).toBe("p1");
    expect(run1.engagementRateBasis).toBe("REACH");
    expect(run1.formatPerformance.find((f) => f.format === "REEL")?.postCount).toBe(1);
  });

  it("excludes unavailable reach pillar instead of injecting a neutral score of 50", () => {
    const result = runDeterministicAudit({
      platform: "FACEBOOK_PAGE",
      windowDays: 30,
      followersCount: null,
      posts: [
        {
          id: "fb-no-metrics",
          publishedAt: "2026-12-02T12:00:00Z",
          format: "OTHER",
          captionExcerpt: "Missing insights post",
          likes: null,
          comments: null,
          shares: null,
          saves: null,
          views: null,
          reach: null,
        },
      ],
    });

    expect(result.scores.find((s) => s.category === "REACH_DISCOVERY")).toBeUndefined();
    expect(result.scores.find((s) => s.category === "ENGAGEMENT_QUALITY")).toBeUndefined();
    expect(result.engagementRateBasis).toBe("UNAVAILABLE");
    expect(result.metrics.find((m) => m.metricKey === "save_share_ratio")?.value).toBeNull();
  });

  it("never presents unavailable Meta metrics as zero", () => {
    const result = runDeterministicAudit({
      platform: "FACEBOOK_PAGE",
      windowDays: 30,
      followersCount: null,
      posts: [
        {
          id: "fb1",
          publishedAt: "2026-12-02T12:00:00Z",
          format: "IMAGE",
          captionExcerpt: "Launch update",
          likes: 15,
          comments: 2,
          shares: 1,
          saves: null,
          views: null,
          reach: null,
        },
      ],
    });

    const viewsMetric = result.metrics.find((m) => m.metricKey === "avg_views_per_post");
    const reachMetric = result.metrics.find((m) => m.metricKey === "avg_reach_per_post");
    const engagementMetric = result.metrics.find((m) => m.metricKey === "engagement_rate");

    expect(viewsMetric?.value).toBeNull();
    expect(viewsMetric?.availabilityStatus).toBe("UNAVAILABLE_META_LIMIT");
    expect(reachMetric?.value).toBeNull();
    expect(reachMetric?.availabilityStatus).toBe("UNAVAILABLE_META_LIMIT");
    expect(engagementMetric?.value).toBeNull();
    expect(engagementMetric?.availabilityStatus).toBe("UNAVAILABLE_META_LIMIT");
  });

  it("handles zero posts safely without NaN", () => {
    const result = runDeterministicAudit({
      platform: "INSTAGRAM_PROFESSIONAL",
      windowDays: 30,
      followersCount: 500,
      posts: [],
    });

    expect(result.postsAnalyzedCount).toBe(0);
    expect(result.overallScore).toBe(0);
    expect(Number.isNaN(result.overallScore)).toBe(false);
  });
});
