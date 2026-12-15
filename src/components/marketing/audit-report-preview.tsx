"use client";

import { Sparkles } from "lucide-react";
import {
  EngagementTrendChart,
  type EngagementTrendPoint,
} from "@/components/charts/engagement-trend-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const SAMPLE_TREND: EngagementTrendPoint[] = [
  { date: "Nov 16", engagementRate: 3.1, benchmarkRate: 2.9 },
  { date: "Nov 22", engagementRate: 3.6, benchmarkRate: 3.0 },
  { date: "Nov 28", engagementRate: 4.0, benchmarkRate: 3.1 },
  { date: "Dec 04", engagementRate: 3.8, benchmarkRate: 3.1 },
  { date: "Dec 10", engagementRate: 4.4, benchmarkRate: 3.2 },
  { date: "Dec 15", engagementRate: 4.7, benchmarkRate: 3.3 },
];

const SAMPLE_PILLARS = [
  { label: "Reach & Discovery", score: 86, weight: "30%" },
  { label: "Engagement Quality", score: 88, weight: "35%" },
  { label: "Content Consistency", score: 72, weight: "20%" },
  { label: "Format Diversity", score: 78, weight: "15%" },
];

export function AuditReportPreview() {
  return (
    <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_12px_32px_-8px_rgba(23,23,23,0.08)]">
      {/* Editorial Report Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[12px] font-medium text-[var(--text-primary)]">
            @northstar.roastery
          </span>
          <span className="text-[var(--text-disabled)]">·</span>
          <span className="text-[12px] text-[var(--text-muted)]">
            Instagram Professional · 30-day window
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning">Sample Report · Illustrative Demo Data</Badge>
        </div>
      </div>

      {/* Report Body */}
      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* Left: Score + Verified KPIs + Chart */}
        <div className="space-y-5 lg:col-span-8">
          {/* Score & 3 Verified KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-[12px] text-[var(--text-muted)]">Audit Score</p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="tabular-nums text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  82
                </span>
                <span className="text-[12px] text-[var(--text-muted)]">/ 100</span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-[var(--status-success-fg)]">
                Deterministic
              </p>
            </div>

            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-[12px] text-[var(--text-muted)]">Engagement Rate</p>
              <p className="mt-1 tabular-nums text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                4.18%
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--status-success-fg)]">
                +0.6% vs prior
              </p>
            </div>

            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-[12px] text-[var(--text-muted)]">Avg Views / Post</p>
              <p className="mt-1 tabular-nums text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                5,840
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">24 posts analyzed</p>
            </div>

            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-[12px] text-[var(--text-muted)]">Demographics</p>
              <p className="mt-1.5 text-[15px] font-semibold text-[var(--text-muted)]">
                Unavailable
              </p>
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                Meta &lt;100 limit (never 0)
              </p>
            </div>
          </div>

          {/* Chart */}
          <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                Engagement Rate Trend (Sample)
              </p>
              <span className="text-[11px] text-[var(--text-muted)]">
                Orange: Current · Gray: Prior 30d
              </span>
            </div>
            <EngagementTrendChart data={SAMPLE_TREND} />
          </div>
        </div>

        {/* Right: Deterministic Pillar Breakdown + Claude AI Recommendations */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <Card className="border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Pillar Breakdown
            </p>
            <div className="mt-3 space-y-3">
              {SAMPLE_PILLARS.map((pillar) => (
                <div key={pillar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[var(--text-primary)]">{pillar.label}</span>
                    <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                      {pillar.score}/100
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-black)]"
                      style={{ width: `${pillar.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-orange)]" strokeWidth={2} />
              <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                AI Recommendations (Sample)
              </span>
            </div>

            <div className="rounded-[8px] border border-[var(--border-subtle)] border-l-[3px] border-l-[var(--brand-orange)] bg-[var(--bg-surface)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="info">AI Advice</Badge>
                <Badge variant="danger">High Priority</Badge>
              </div>
              <p className="mt-2 text-[13px] font-semibold text-[var(--text-primary)]">
                Increase weekly cadence from 3.2 to 4.5 posts
              </p>
              <p className="mt-1 text-[12px] leading-[1.45] text-[var(--text-secondary)]">
                Consistency is your lowest pillar (72/100). Adding one mid-week Reel closes the gap.
              </p>
              <span className="mt-2 inline-block rounded bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                evidence: posting_cadence_weekly
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
