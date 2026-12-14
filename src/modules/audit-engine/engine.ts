import type {
  AuditEngineInput,
  ComputedMetric,
  ComputedPillarScore,
  DeterministicAuditResult,
  MediaFormat,
  NormalizedPost,
  PostPerformanceSummary,
} from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function postInteractions(post: NormalizedPost): number {
  return (post.likes ?? 0) + (post.comments ?? 0) + (post.shares ?? 0) + (post.saves ?? 0);
}

export function runDeterministicAudit(input: AuditEngineInput): DeterministicAuditResult {
  const posts = input.posts;
  const postsCount = posts.length;
  const weeks = Math.max(input.windowDays / 7, 1);

  const formatBreakdown: Record<MediaFormat, number> = {
    REEL: 0,
    CAROUSEL: 0,
    IMAGE: 0,
    VIDEO: 0,
    LINK: 0,
    OTHER: 0,
  };

  for (const post of posts) {
    formatBreakdown[post.format] += 1;
  }

  const postsWithViews = posts.filter((p): p is NormalizedPost & { views: number } => p.views !== null);
  const postsWithReach = posts.filter((p): p is NormalizedPost & { reach: number } => p.reach !== null);

  const totalInteractions = posts.reduce((sum, p) => sum + postInteractions(p), 0);
  const totalSavesAndShares = posts.reduce((sum, p) => sum + (p.saves ?? 0) + (p.shares ?? 0), 0);

  const avgViewsPerPost =
    postsCount === 0
      ? null
      : postsWithViews.length > 0
        ? round(postsWithViews.reduce((sum, p) => sum + p.views, 0) / postsWithViews.length, 1)
        : null;

  const avgReachPerPost =
    postsCount === 0
      ? null
      : postsWithReach.length > 0
        ? round(postsWithReach.reduce((sum, p) => sum + p.reach, 0) / postsWithReach.length, 1)
        : null;

  const avgInteractionsPerPost = postsCount > 0 ? totalInteractions / postsCount : null;

  let engagementRate: number | null = null;
  let engagementAvailability: ComputedMetric["availabilityStatus"] = "INSUFFICIENT_DATA";

  if (postsCount > 0 && avgInteractionsPerPost !== null) {
    if (avgReachPerPost !== null && avgReachPerPost > 0) {
      engagementRate = round((avgInteractionsPerPost / avgReachPerPost) * 100, 2);
      engagementAvailability = "AVAILABLE";
    } else if (input.followersCount !== null && input.followersCount > 0) {
      engagementRate = round((avgInteractionsPerPost / input.followersCount) * 100, 2);
      engagementAvailability = "AVAILABLE";
    } else {
      engagementAvailability = "UNAVAILABLE_META_LIMIT";
    }
  }

  const cadencePerWeek = round(postsCount / weeks, 2);
  const saveShareRatio =
    totalInteractions > 0 ? round((totalSavesAndShares / totalInteractions) * 100, 2) : null;

  const metrics: ComputedMetric[] = [
    {
      metricKey: "engagement_rate",
      label: "Engagement Rate",
      value: engagementRate,
      unit: "PERCENT",
      availabilityStatus: engagementAvailability,
    },
    {
      metricKey: "avg_views_per_post",
      label: "Average Views per Post",
      value: avgViewsPerPost,
      unit: "COUNT",
      availabilityStatus:
        postsCount === 0
          ? "INSUFFICIENT_DATA"
          : avgViewsPerPost !== null
            ? "AVAILABLE"
            : "UNAVAILABLE_META_LIMIT",
    },
    {
      metricKey: "avg_reach_per_post",
      label: "Average Reach per Post",
      value: avgReachPerPost,
      unit: "COUNT",
      availabilityStatus:
        postsCount === 0
          ? "INSUFFICIENT_DATA"
          : avgReachPerPost !== null
            ? "AVAILABLE"
            : "UNAVAILABLE_META_LIMIT",
    },
    {
      metricKey: "posting_cadence_weekly",
      label: "Posting Cadence (Weekly)",
      value: cadencePerWeek,
      unit: "PER_WEEK",
      availabilityStatus: "AVAILABLE",
    },
    {
      metricKey: "save_share_ratio",
      label: "Saves & Shares Share",
      value: saveShareRatio,
      unit: "PERCENT",
      availabilityStatus: postsCount === 0 || totalInteractions === 0 ? "INSUFFICIENT_DATA" : "AVAILABLE",
    },
  ];

  // Pillar 1: Reach & Discovery (weight 0.30)
  let reachScore = 50;
  let reachRationale = "Reach metrics unavailable from Meta; neutral baseline applied.";
  if (avgReachPerPost !== null && input.followersCount !== null && input.followersCount > 0) {
    const reachRatio = avgReachPerPost / input.followersCount;
    reachScore = Math.round(clamp(reachRatio * 100, 15, 100));
    reachRationale = `Average post reaches ${round(reachRatio * 100, 1)}% of follower base.`;
  } else if (avgViewsPerPost !== null) {
    reachScore = Math.round(clamp(Math.log10(avgViewsPerPost + 1) * 24, 20, 100));
    reachRationale = `Average of ${avgViewsPerPost} views per post across analyzed media.`;
  } else if (postsCount === 0) {
    reachScore = 0;
    reachRationale = "No posts published during the selected audit window.";
  }

  // Pillar 2: Engagement Quality (weight 0.35)
  let engagementScore = 0;
  let engagementRationale = "Insufficient post interaction data to score engagement.";
  if (engagementRate !== null) {
    // 5%+ engagement rate approaches 95-100; 2.5% ~ 70; 1% ~ 45
    engagementScore = Math.round(clamp(engagementRate * 18 + 25, 10, 100));
    engagementRationale = `Verified engagement rate of ${engagementRate}% across ${postsCount} posts.`;
  }

  // Pillar 3: Content Consistency (weight 0.20)
  // Target cadence: 4-5 posts/week = 90-100
  const consistencyScore =
    postsCount === 0 ? 0 : Math.round(clamp((cadencePerWeek / 4.5) * 95, 15, 100));
  const consistencyRationale =
    postsCount === 0
      ? "No publishing activity recorded in this window."
      : `Publishing ${cadencePerWeek} posts/week against a 4.5 posts/week benchmark.`;

  // Pillar 4: Format Diversity (weight 0.15)
  const activeFormats = Object.values(formatBreakdown).filter((count) => count > 0).length;
  const diversityScore =
    postsCount === 0 ? 0 : Math.round(clamp(activeFormats * 30 + 10, 20, 100));
  const diversityRationale =
    postsCount === 0
      ? "No content formats to evaluate."
      : `Used ${activeFormats} distinct content format${activeFormats === 1 ? "" : "s"} in this window.`;

  const scores: ComputedPillarScore[] = [
    {
      category: "REACH_DISCOVERY",
      score: reachScore,
      weight: 0.3,
      rationaleSummary: reachRationale,
    },
    {
      category: "ENGAGEMENT_QUALITY",
      score: engagementScore,
      weight: 0.35,
      rationaleSummary: engagementRationale,
    },
    {
      category: "CONTENT_CONSISTENCY",
      score: consistencyScore,
      weight: 0.2,
      rationaleSummary: consistencyRationale,
    },
    {
      category: "FORMAT_DIVERSITY",
      score: diversityScore,
      weight: 0.15,
      rationaleSummary: diversityRationale,
    },
  ];

  const overallScore = Math.round(
    scores.reduce((sum, item) => sum + item.score * item.weight, 0),
  );

  const ranked: PostPerformanceSummary[] = [...posts]
    .map((p) => ({
      id: p.id,
      format: p.format,
      publishedAt: p.publishedAt,
      captionExcerpt: p.captionExcerpt.slice(0, 160),
      totalInteractions: postInteractions(p),
      views: p.views,
      reach: p.reach,
    }))
    .sort((a, b) => b.totalInteractions - a.totalInteractions);

  const topPosts = ranked.slice(0, 3);
  const bottomPosts = ranked.length > 3 ? ranked.slice(-3).reverse() : [];

  return {
    postsAnalyzedCount: postsCount,
    overallScore,
    metrics,
    scores,
    formatBreakdown,
    topPosts,
    bottomPosts,
  };
}
