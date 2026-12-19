import type {
  AuditEngineInput,
  ComputedMetric,
  ComputedPillarScore,
  DeterministicAuditResult,
  FormatEngagementSummary,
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

function sumAvailableInteractions(post: NormalizedPost): number | null {
  const fields = [post.likes, post.comments, post.shares, post.saves].filter(
    (v): v is number => v !== null,
  );
  if (fields.length === 0) return null;
  return fields.reduce((sum, v) => sum + v, 0);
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
  const interactionValues = posts
    .map((p) => sumAvailableInteractions(p))
    .filter((v): v is number => v !== null);
  const hasAnyInteractionData = interactionValues.length > 0;
  const totalInteractions = hasAnyInteractionData
    ? interactionValues.reduce((sum, v) => sum + v, 0)
    : null;

  const savesAndSharesValues = posts
    .map((p) => {
      const vals = [p.saves, p.shares].filter((v): v is number => v !== null);
      return vals.length > 0 ? vals.reduce((s, v) => s + v, 0) : null;
    })
    .filter((v): v is number => v !== null);
  const totalSavesAndShares =
    savesAndSharesValues.length > 0
      ? savesAndSharesValues.reduce((sum, v) => sum + v, 0)
      : null;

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

  const avgInteractionsPerPost =
    hasAnyInteractionData && totalInteractions !== null
      ? totalInteractions / interactionValues.length
      : null;

  // Compute reach-based and follower-based engagement rates separately so denominators are never conflated.
  const engagementRateByReach =
    avgInteractionsPerPost !== null && avgReachPerPost !== null && avgReachPerPost > 0
      ? round((avgInteractionsPerPost / avgReachPerPost) * 100, 2)
      : null;

  const engagementRateByFollowers =
    avgInteractionsPerPost !== null && input.followersCount !== null && input.followersCount > 0
      ? round((avgInteractionsPerPost / input.followersCount) * 100, 2)
      : null;

  let engagementRate: number | null = null;
  let engagementRateBasis: DeterministicAuditResult["engagementRateBasis"] = "UNAVAILABLE";
  let engagementLabel = "Engagement Rate";
  let engagementAvailability: ComputedMetric["availabilityStatus"] = "INSUFFICIENT_DATA";

  if (postsCount > 0) {
    if (engagementRateByReach !== null) {
      engagementRate = engagementRateByReach;
      engagementRateBasis = "REACH";
      engagementLabel = "Engagement Rate (per Reach)";
      engagementAvailability = "AVAILABLE";
    } else if (engagementRateByFollowers !== null) {
      engagementRate = engagementRateByFollowers;
      engagementRateBasis = "FOLLOWERS";
      engagementLabel = "Engagement Rate (per Follower)";
      engagementAvailability = "AVAILABLE";
    } else {
      engagementAvailability = "UNAVAILABLE_META_LIMIT";
    }
  }

  const cadencePerWeek = round(postsCount / weeks, 2);
  const saveShareRatio =
    totalInteractions !== null && totalInteractions > 0 && totalSavesAndShares !== null
      ? round((totalSavesAndShares / totalInteractions) * 100, 2)
      : null;

  const metrics: ComputedMetric[] = [
    {
      metricKey: "engagement_rate",
      label: engagementLabel,
      value: engagementRate,
      unit: "PERCENT",
      availabilityStatus: engagementAvailability,
    },
    {
      metricKey: "engagement_rate_by_reach",
      label: "Engagement Rate (per Reach)",
      value: engagementRateByReach,
      unit: "PERCENT",
      availabilityStatus:
        postsCount === 0
          ? "INSUFFICIENT_DATA"
          : engagementRateByReach !== null
            ? "AVAILABLE"
            : "UNAVAILABLE_META_LIMIT",
    },
    {
      metricKey: "engagement_rate_by_followers",
      label: "Engagement Rate (per Follower)",
      value: engagementRateByFollowers,
      unit: "PERCENT",
      availabilityStatus:
        postsCount === 0
          ? "INSUFFICIENT_DATA"
          : engagementRateByFollowers !== null
            ? "AVAILABLE"
            : "UNAVAILABLE_META_LIMIT",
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
      availabilityStatus:
        postsCount === 0 || !hasAnyInteractionData || totalSavesAndShares === null
          ? "INSUFFICIENT_DATA"
          : totalInteractions === 0
            ? "INSUFFICIENT_DATA"
            : "AVAILABLE",
    },
  ];

  // Pillar 1: Reach & Discovery (weight 0.30) — NEVER invent a neutral 50 when unavailable
  let reachScore = 0;
  let reachAvailable = false;
  let reachRationale = "Reach and view metrics unavailable from Meta; excluded from overall score.";
  if (avgReachPerPost !== null && input.followersCount !== null && input.followersCount > 0) {
    const reachRatio = avgReachPerPost / input.followersCount;
    reachScore = Math.round(clamp(reachRatio * 100, 15, 100));
    reachAvailable = true;
    reachRationale = `Average post reaches ${round(reachRatio * 100, 1)}% of follower base.`;
  } else if (avgViewsPerPost !== null) {
    reachScore = Math.round(clamp(Math.log10(avgViewsPerPost + 1) * 24, 20, 100));
    reachAvailable = true;
    reachRationale = `Average of ${avgViewsPerPost} views per post across analyzed media.`;
  } else if (postsCount === 0) {
    reachScore = 0;
    reachAvailable = true;
    reachRationale = "No posts published during the selected audit window.";
  }

  // Pillar 2: Engagement Quality (weight 0.35)
  let engagementScore = 0;
  let engagementAvailable = false;
  let engagementRationale = "Insufficient interaction data to score engagement; excluded from overall score.";
  if (engagementRate !== null) {
    engagementScore = Math.round(clamp(engagementRate * 18 + 25, 10, 100));
    engagementAvailable = true;
    const basisText = engagementRateBasis === "REACH" ? "per reach" : "per follower";
    engagementRationale = `Verified engagement rate of ${engagementRate}% (${basisText}) across ${interactionValues.length} posts.`;
  } else if (postsCount === 0) {
    engagementScore = 0;
    engagementAvailable = true;
    engagementRationale = "No posts published during the selected audit window.";
  }

  // Pillar 3: Content Consistency (weight 0.20)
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

  const allScores: ComputedPillarScore[] = [
    {
      category: "REACH_DISCOVERY",
      score: reachScore,
      weight: 0.3,
      rationaleSummary: reachRationale,
      available: reachAvailable,
    },
    {
      category: "ENGAGEMENT_QUALITY",
      score: engagementScore,
      weight: 0.35,
      rationaleSummary: engagementRationale,
      available: engagementAvailable,
    },
    {
      category: "CONTENT_CONSISTENCY",
      score: consistencyScore,
      weight: 0.2,
      rationaleSummary: consistencyRationale,
      available: true,
    },
    {
      category: "FORMAT_DIVERSITY",
      score: diversityScore,
      weight: 0.15,
      rationaleSummary: diversityRationale,
      available: true,
    },
  ];

  // Weighted average strictly across available pillars (no fabricated baseline scores).
  const availablePillars = allScores.filter((p) => p.available !== false);
  const weightSum = availablePillars.reduce((sum, p) => sum + p.weight, 0);
  const overallScore =
    weightSum > 0
      ? Math.round(
          availablePillars.reduce((sum, item) => sum + item.score * item.weight, 0) / weightSum,
        )
      : 0;

  // Format-level performance breakdown (Reels vs Carousels vs Images vs Video)
  const formats: MediaFormat[] = ["REEL", "CAROUSEL", "IMAGE", "VIDEO", "LINK", "OTHER"];
  const formatPerformance: FormatEngagementSummary[] = formats
    .filter((f) => formatBreakdown[f] > 0)
    .map((format) => {
      const group = posts.filter((p) => p.format === format);
      const groupInteractions = group
        .map((p) => sumAvailableInteractions(p))
        .filter((v): v is number => v !== null);
      const groupReach = group.map((p) => p.reach).filter((v): v is number => v !== null);
      const groupViews = group.map((p) => p.views).filter((v): v is number => v !== null);
      const avgInt =
        groupInteractions.length > 0
          ? round(groupInteractions.reduce((s, v) => s + v, 0) / groupInteractions.length, 1)
          : null;
      const avgR =
        groupReach.length > 0
          ? round(groupReach.reduce((s, v) => s + v, 0) / groupReach.length, 1)
          : null;
      const avgV =
        groupViews.length > 0
          ? round(groupViews.reduce((s, v) => s + v, 0) / groupViews.length, 1)
          : null;
      return {
        format,
        postCount: group.length,
        avgInteractions: avgInt,
        avgReach: avgR,
        avgViews: avgV,
        engagementRateByReach:
          avgInt !== null && avgR !== null && avgR > 0 ? round((avgInt / avgR) * 100, 2) : null,
      };
    });

  const ranked: PostPerformanceSummary[] = [...posts]
    .map((p) => ({
      id: p.id,
      format: p.format,
      publishedAt: p.publishedAt,
      captionExcerpt: p.captionExcerpt.slice(0, 160),
      totalInteractions: sumAvailableInteractions(p) ?? 0,
      views: p.views,
      reach: p.reach,
    }))
    .sort((a, b) => b.totalInteractions - a.totalInteractions);

  const topPosts = ranked.slice(0, 3);
  const bottomPosts = ranked.length > 3 ? ranked.slice(-3).reverse() : [];

  return {
    postsAnalyzedCount: postsCount,
    overallScore,
    engagementRateBasis,
    metrics,
    scores: allScores.filter((s) => s.available !== false),
    formatBreakdown,
    formatPerformance,
    topPosts,
    bottomPosts,
  };
}
