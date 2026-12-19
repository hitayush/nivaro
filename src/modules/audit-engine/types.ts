export type MediaFormat = "REEL" | "CAROUSEL" | "IMAGE" | "VIDEO" | "LINK" | "OTHER";

export interface NormalizedPost {
  id: string;
  publishedAt: string; // ISO-8601
  format: MediaFormat;
  captionExcerpt: string;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  views: number | null;
  reach: number | null;
}

export interface AuditEngineInput {
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  windowDays: number;
  followersCount: number | null;
  posts: NormalizedPost[];
}

export interface ComputedMetric {
  metricKey: string;
  label: string;
  value: number | null;
  unit: "PERCENT" | "COUNT" | "RATIO" | "PER_WEEK";
  availabilityStatus: "AVAILABLE" | "UNAVAILABLE_META_LIMIT" | "INSUFFICIENT_DATA";
}

export interface ComputedPillarScore {
  category:
    | "REACH_DISCOVERY"
    | "ENGAGEMENT_QUALITY"
    | "CONTENT_CONSISTENCY"
    | "FORMAT_DIVERSITY";
  score: number;
  weight: number;
  rationaleSummary: string;
  available?: boolean;
}

export interface PostPerformanceSummary {
  id: string;
  format: MediaFormat;
  publishedAt: string;
  captionExcerpt: string;
  totalInteractions: number;
  views: number | null;
  reach: number | null;
}

export interface FormatEngagementSummary {
  format: MediaFormat;
  postCount: number;
  avgInteractions: number | null;
  avgReach: number | null;
  avgViews: number | null;
  engagementRateByReach: number | null;
}

export interface DeterministicAuditResult {
  postsAnalyzedCount: number;
  overallScore: number;
  engagementRateBasis: "REACH" | "FOLLOWERS" | "UNAVAILABLE";
  metrics: ComputedMetric[];
  scores: ComputedPillarScore[];
  formatBreakdown: Record<MediaFormat, number>;
  formatPerformance: FormatEngagementSummary[];
  topPosts: PostPerformanceSummary[];
  bottomPosts: PostPerformanceSummary[];
}
