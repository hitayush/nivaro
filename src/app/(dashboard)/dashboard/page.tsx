import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Sparkles } from "lucide-react";
import {
  EngagementTrendChart,
  type EngagementTrendPoint,
} from "@/components/charts/engagement-trend-chart";
import {
  FormatBreakdownChart,
  type FormatPerformancePoint,
} from "@/components/charts/format-breakdown-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { getSession } from "@/modules/auth/session";

const DEMO_TREND_DATA: EngagementTrendPoint[] = [
  { date: "Nov 18", engagementRate: 3.4, benchmarkRate: 3.1 },
  { date: "Nov 23", engagementRate: 3.9, benchmarkRate: 3.2 },
  { date: "Nov 28", engagementRate: 4.1, benchmarkRate: 3.3 },
  { date: "Dec 03", engagementRate: 3.8, benchmarkRate: 3.2 },
  { date: "Dec 08", engagementRate: 4.5, benchmarkRate: 3.4 },
  { date: "Dec 13", engagementRate: 4.8, benchmarkRate: 3.5 },
];

const DEMO_FORMAT_DATA: FormatPerformancePoint[] = [
  { format: "Reels", avgEngagement: 5.4 },
  { format: "Carousels", avgEngagement: 4.2 },
  { format: "Static", avgEngagement: 2.3 },
  { format: "Video", avgEngagement: 3.6 },
];

function formatMetric(value: unknown, unit: string): string {
  if (value === null || value === undefined) return "Unavailable";
  const num = Number(value);
  if (Number.isNaN(num)) return "Unavailable";
  if (unit === "PERCENT") return `${num.toFixed(2)}%`;
  if (unit === "PER_WEEK") return `${num.toFixed(1)} / wk`;
  return num.toLocaleString();
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [accountsCount, latestAudit] = await Promise.all([
    db.socialAccount.count({
      where: { organizationId: session.organizationId, isActive: true },
    }),
    db.audit.findFirst({
      where: {
        organizationId: session.organizationId,
        status: { in: ["COMPLETED", "COMPLETED_WITHOUT_AI"] },
      },
      orderBy: { createdAt: "desc" },
      include: {
        socialAccount: { select: { displayName: true, platform: true, username: true } },
        metrics: true,
        scores: true,
        recommendations: { orderBy: { priority: "asc" }, take: 4 },
      },
    }),
  ]);

  if (latestAudit) {
    const engagement = latestAudit.metrics.find((m) => m.metricKey === "engagement_rate");
    const avgViews = latestAudit.metrics.find((m) => m.metricKey === "avg_views_per_post");
    const cadence = latestAudit.metrics.find((m) => m.metricKey === "posting_cadence_weekly");

    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {latestAudit.socialAccount.displayName} Overview
              </h1>
              <Badge variant="success">Verified Live Audit</Badge>
            </div>
            <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
              Latest audit completed on{" "}
              {new Date(latestAudit.completedAt ?? latestAudit.createdAt).toLocaleDateString()} ·{" "}
              <span className="tabular-nums">{latestAudit.postsAnalyzedCount}</span> posts analyzed.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/audits/${latestAudit.id}`}>
              <Button variant="secondary" size="sm">
                Full Report
              </Button>
            </Link>
            <Link href="/dashboard/audits">
              <Button variant="primary" size="sm">
                + Run New Audit
              </Button>
            </Link>
          </div>
        </div>

        {/* Live 4 KPI Row */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-[13px] text-[var(--text-muted)]">Overall Audit Score</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tabular-nums text-[28px] font-semibold text-[var(--text-primary)]">
                {latestAudit.overallScore ?? "—"}
              </span>
              <span className="text-[13px] text-[var(--text-muted)]">/ 100</span>
            </div>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">Deterministic score</p>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] text-[var(--text-muted)]">Engagement Rate</p>
            <p className="mt-2 tabular-nums text-[28px] font-semibold text-[var(--text-primary)]">
              {engagement?.availabilityStatus === "AVAILABLE"
                ? formatMetric(engagement.value, engagement.unit)
                : "Unavailable"}
            </p>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">
              {engagement?.availabilityStatus === "AVAILABLE" ? "Verified" : "Meta limit / N/A"}
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] text-[var(--text-muted)]">Avg Views per Post</p>
            <p className="mt-2 tabular-nums text-[28px] font-semibold text-[var(--text-primary)]">
              {avgViews?.availabilityStatus === "AVAILABLE"
                ? formatMetric(avgViews.value, avgViews.unit)
                : "Unavailable"}
            </p>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">Meta v22 views</p>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] text-[var(--text-muted)]">Posting Cadence</p>
            <p className="mt-2 tabular-nums text-[28px] font-semibold text-[var(--text-primary)]">
              {cadence?.availabilityStatus === "AVAILABLE"
                ? formatMetric(cadence.value, cadence.unit)
                : "Unavailable"}
            </p>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">Target: 4.5 / wk</p>
          </Card>
        </section>

        {/* AI Recommendations */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--brand-orange)]" />
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                AI-Generated Recommendations (Claude)
              </h2>
            </div>
            <Link
              href={`/dashboard/audits/${latestAudit.id}`}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--brand-orange-text)] hover:underline"
            >
              Inspect full report <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {latestAudit.recommendations.map((rec) => (
              <Card key={rec.id} className="border-l-[3px] border-l-[var(--brand-orange)] p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="info">AI Recommendation</Badge>
                  <Badge variant={rec.priority === "HIGH" ? "danger" : "warning"}>
                    {rec.priority} Priority
                  </Badge>
                </div>
                <h3 className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
                  {rec.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                  {rec.rationale}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Marketing Audit Overview
            </h1>
            <Badge variant="neutral">Demo Data</Badge>
          </div>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            {accountsCount > 0
              ? "You have connected social accounts ready—run your first audit to replace this preview with live data."
              : "Connect your Meta account to replace this preview with verified Facebook Page & Instagram Professional metrics."}
          </p>
        </div>
        <Link href={accountsCount > 0 ? "/dashboard/audits" : "/dashboard/accounts"}>
          <Button variant="primary">
            {accountsCount > 0 ? "Run First Audit" : "Connect Meta Account"}
          </Button>
        </Link>
      </div>

      {/* Top 4 KPI Cards (Demo Data) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-[13px] text-[var(--text-muted)]">Overall Audit Score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular-nums text-[28px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              84
            </span>
            <span className="text-[13px] text-[var(--text-muted)]">/ 100</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="success">+6 pts</Badge>
            <span className="text-[12px] text-[var(--text-muted)]">Deterministic</span>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-[13px] text-[var(--text-muted)]">Engagement Rate</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular-nums text-[28px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              4.28%
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="success">+0.41%</Badge>
            <span className="text-[12px] text-[var(--text-muted)]">Demo</span>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-[13px] text-[var(--text-muted)]">Avg Views per Post</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular-nums text-[28px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              6,420
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="success">+18.2%</Badge>
            <span className="text-[12px] text-[var(--text-muted)]">Meta v22 views</span>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-[13px] text-[var(--text-muted)]">Audience Demographics</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[20px] font-semibold tracking-[-0.015em] text-[var(--text-muted)]">
              Unavailable
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="neutral">Meta &lt;100 limit</Badge>
            <span className="text-[12px] text-[var(--text-muted)]">Never shown as 0</span>
          </div>
        </Card>
      </section>

      {/* Charts Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Engagement Trend (30 Days)</CardTitle>
            <CardDescription>
              Primary orange series vs. neutral gray prior 30-day baseline (Demo Data).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EngagementTrendChart data={DEMO_TREND_DATA} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Performance by Format</CardTitle>
            <CardDescription>
              Average engagement rate across Reels, Carousels, Static, and Video posts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormatBreakdownChart data={DEMO_FORMAT_DATA} />
          </CardContent>
        </Card>
      </section>

      {/* AI Recommendations (Demo) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--brand-orange)]" strokeWidth={1.75} />
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              AI-Generated Recommendations (Claude)
            </h2>
          </div>
          <Badge variant="info">Grounded in verified metrics</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="border-l-[3px] border-l-[var(--brand-orange)] p-5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="info">AI Recommendation</Badge>
              <Badge variant="danger">High Priority</Badge>
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
              Shift 2 weekly static posts into short-form Reels
            </h3>
            <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
              Reels generated 2.3x higher engagement than static posts in the analyzed window while
              representing only 25% of published volume.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                engagement_rate
              </span>
              <span className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                avg_views_per_post
              </span>
            </div>
          </Card>

          <Card className="border-l-[3px] border-l-[var(--brand-orange)] p-5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="info">AI Recommendation</Badge>
              <Badge variant="warning">Medium Priority</Badge>
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
              Stabilize publishing cadence to 4–5 posts per week
            </h3>
            <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
              Increasing weekly consistency from 3.0 to 4.5 posts/week closes the largest gap in
              your Content Consistency pillar score.
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                posting_cadence_weekly
              </span>
              <Link
                href="/dashboard/audits"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--brand-orange-text)] hover:underline"
              >
                View audits <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
