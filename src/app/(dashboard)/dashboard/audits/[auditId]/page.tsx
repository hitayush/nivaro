import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AuditStatusPoller, RetryAiButton } from "@/components/dashboard/audit-status-poller";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuditReport } from "@/modules/audits/service";
import { getSession } from "@/modules/auth/session";

function formatMetricValue(value: unknown, unit: string): string {
  if (value === null || value === undefined) return "Unavailable";
  const num = Number(value);
  if (Number.isNaN(num)) return "Unavailable";
  if (unit === "PERCENT") return `${num.toFixed(2)}%`;
  if (unit === "PER_WEEK") return `${num.toFixed(1)} / wk`;
  return num.toLocaleString();
}

function formatPillarName(category: string): string {
  switch (category) {
    case "REACH_DISCOVERY":
      return "Reach & Discovery";
    case "ENGAGEMENT_QUALITY":
      return "Engagement Quality";
    case "CONTENT_CONSISTENCY":
      return "Content Consistency";
    case "FORMAT_DIVERSITY":
      return "Format Diversity";
    default:
      return category;
  }
}

export default async function AuditDetailPage({
  params,
}: {
  params: Promise<{ auditId: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { auditId } = await params;

  let audit;
  try {
    audit = await getAuditReport(session.organizationId, auditId);
  } catch {
    notFound();
  }

  const isRunning =
    audit.status === "PENDING" ||
    audit.status === "COLLECTING" ||
    audit.status === "SCORING" ||
    audit.status === "ANALYZING";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/audits"
            className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Audits
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {audit.socialAccount.displayName} Audit Report
            </h1>
            <Badge variant={audit.status === "COMPLETED" ? "success" : "neutral"}>
              {audit.status}
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            {audit.socialAccount.platform === "INSTAGRAM_PROFESSIONAL"
              ? "Instagram Professional"
              : "Facebook Page"}{" "}
            · {new Date(audit.windowStart).toLocaleDateString()} –{" "}
            {new Date(audit.windowEnd).toLocaleDateString()} ·{" "}
            <span className="tabular-nums">{audit.postsAnalyzedCount}</span> posts analyzed
          </p>
        </div>
      </div>

      {isRunning ? (
        <AuditStatusPoller auditId={audit.id} initialStatus={audit.status} />
      ) : null}

      {audit.status === "FAILED" ? (
        <Alert variant="error">
          Audit failed ({audit.errorCode ?? "ERROR"}): {audit.errorMessage ?? "Unknown error"}
        </Alert>
      ) : null}

      {audit.status === "COMPLETED_WITHOUT_AI" ? (
        <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-4 sm:flex-row sm:items-center">
          <p className="text-[13px] text-[var(--status-warning-fg)]">
            Deterministic metrics completed, but Claude AI synthesis did not finish.
          </p>
          <RetryAiButton auditId={audit.id} />
        </div>
      ) : null}

      {!isRunning && audit.status !== "FAILED" ? (
        <>
          {/* Overall Score & Pillar Scores */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Deterministic Audit Score
              </p>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="tabular-nums text-[42px] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  {audit.overallScore ?? "—"}
                </span>
                <span className="text-[15px] text-[var(--text-muted)]">/ 100</span>
              </div>
              <p className="mt-3 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                {audit.executiveSummary ??
                  "Quantitative performance computed deterministically from authorized Meta insights."}
              </p>
            </Card>

            <Card className="p-6 lg:col-span-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Pillar Breakdown
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {audit.scores.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {formatPillarName(pillar.category)}
                      </span>
                      <span className="tabular-nums text-[14px] font-semibold text-[var(--text-primary)]">
                        {pillar.score}/100
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--brand-black)]"
                        style={{ width: `${pillar.score}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[12px] leading-[1.45] text-[var(--text-secondary)]">
                      {pillar.rationaleSummary}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Verified Metrics Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Verified Metrics</CardTitle>
              <CardDescription>
                Unavailable Meta metrics are explicitly labeled and never presented as 0.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {audit.metrics.map((metric) => {
                const isAvailable = metric.availabilityStatus === "AVAILABLE";
                return (
                  <div
                    key={metric.id}
                    className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[var(--text-muted)]">{metric.label}</span>
                      <Badge variant={isAvailable ? "success" : "neutral"}>
                        {isAvailable ? "Verified" : "Unavailable"}
                      </Badge>
                    </div>
                    <p className="mt-2 tabular-nums text-[24px] font-semibold text-[var(--text-primary)]">
                      {isAvailable ? formatMetricValue(metric.value, metric.unit) : "Unavailable"}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {metric.metricKey}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--brand-orange)]" />
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  AI-Generated Recommendations (Claude)
                </h2>
              </div>
              <Badge variant="info">Grounded in verified metrics</Badge>
            </div>

            {audit.recommendations.length === 0 ? (
              <Card className="p-6 text-[13px] text-[var(--text-muted)]">
                No AI recommendations available for this audit yet.
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {audit.recommendations.map((rec) => {
                  const steps = Array.isArray(rec.actionSteps) ? (rec.actionSteps as string[]) : [];
                  return (
                    <Card
                      key={rec.id}
                      className="border-l-[3px] border-l-[var(--brand-orange)] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="info">AI Recommendation</Badge>
                        <Badge
                          variant={
                            rec.priority === "HIGH"
                              ? "danger"
                              : rec.priority === "MEDIUM"
                                ? "warning"
                                : "neutral"
                          }
                        >
                          {rec.priority} Priority
                        </Badge>
                      </div>
                      <h3 className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
                        {rec.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                        {rec.rationale}
                      </p>
                      {steps.length > 0 ? (
                        <ul className="mt-3 list-disc space-y-1 pl-4 text-[12px] text-[var(--text-primary)]">
                          {steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {rec.evidenceMetricKeys.map((key) => (
                          <span
                            key={key}
                            className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                          >
                            {key}
                          </span>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
