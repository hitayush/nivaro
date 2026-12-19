import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdsAuditReport } from "@/modules/ads-audit-engine/types";
import { getSession } from "@/modules/auth/session";
import { getAdsAuditReport } from "@/modules/meta-ads/service";

function formatMoney(value: number | null, currency: string): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "Unavailable";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

export default async function AdsAuditDetailPage({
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
    audit = await getAdsAuditReport(session.organizationId, auditId);
  } catch {
    notFound();
  }

  const report = audit.reportJson as AdsAuditReport | null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/ads"
          className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ads &amp; ROAS
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {audit.adAccount.name} — Paid Ads Report
          </h1>
          <Badge variant={audit.status === "COMPLETED" ? "success" : "danger"}>
            {audit.status}
          </Badge>
        </div>
        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
          <span className="font-mono">{audit.adAccount.externalAdAccountId}</span> ·{" "}
          {report ? `${report.since} to ${report.until}` : "Window unavailable"} · Currency:{" "}
          {audit.currency}
        </p>
      </div>

      {audit.status === "FAILED" || !report ? (
        <Alert variant="error">
          Paid ads audit failed ({audit.errorCode ?? "ERROR"}):{" "}
          {audit.errorMessage ?? "Report data is unavailable."}
        </Alert>
      ) : (
        <>
          {report.truncated ? (
            <Alert variant="warning">
              Meta returned more pages than the safety cap; figures below represent a partial
              window.
            </Alert>
          ) : null}

          {/* 4 Paid MVP KPI Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-[13px] text-[var(--text-muted)]">3-Month Ad Spend</p>
              <p className="mt-2 tabular-nums text-[26px] font-semibold text-[var(--text-primary)]">
                {formatMoney(report.spendSummary.totalSpend, report.currency)}
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {report.spendSummary.monthly.length} month(s) tracked
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] text-[var(--text-muted)]">Lead Ads Clicks</p>
              <p className="mt-2 tabular-nums text-[26px] font-semibold text-[var(--text-primary)]">
                {report.leadPerformance.status === "AVAILABLE" &&
                report.leadPerformance.totalClicks !== null
                  ? report.leadPerformance.totalClicks.toLocaleString()
                  : "None"}
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {report.leadPerformance.status === "AVAILABLE"
                  ? `Leads: ${report.leadPerformance.totalLeads ?? "Unavailable"} · CPL: ${formatMoney(report.leadPerformance.costPerLead, report.currency)}`
                  : "No lead campaigns in period"}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] text-[var(--text-muted)]">Click Frequency (Time)</p>
              <p className="mt-2 tabular-nums text-[26px] font-semibold text-[var(--text-primary)]">
                {report.clickFrequency.clicksPerWeek !== null
                  ? `${report.clickFrequency.clicksPerWeek.toLocaleString()} / wk`
                  : "Unavailable"}
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {report.clickFrequency.clicksPerDay !== null
                  ? `${report.clickFrequency.clicksPerDay.toLocaleString()} clicks/day avg`
                  : "Insufficient data"}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] text-[var(--text-muted)]">Meta Ad Frequency</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="tabular-nums text-[26px] font-semibold text-[var(--text-primary)]">
                  {report.clickFrequency.avgMetaFrequency !== null
                    ? report.clickFrequency.avgMetaFrequency.toFixed(2)
                    : "Unavailable"}
                </span>
                {report.clickFrequency.highFrequencyWarning ? (
                  <AlertTriangle className="h-4 w-4 text-[var(--status-warning-accent)]" />
                ) : null}
              </div>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {report.clickFrequency.highFrequencyWarning
                  ? "Fatigue risk (>= 3.0)"
                  : "Avg impressions per person"}
              </p>
            </Card>
          </section>

          {/* Q4: ROAS Drop Diagnosis */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Sales Campaign ROAS Drop Diagnosis</CardTitle>
                <Badge
                  variant={
                    report.roasDiagnosis.status === "ANALYZED"
                      ? (report.roasDiagnosis.roasDeltaPercent ?? 0) < 0
                        ? "danger"
                        : "success"
                      : "neutral"
                  }
                >
                  {report.roasDiagnosis.status}
                </Badge>
              </div>
              <CardDescription>{report.roasDiagnosis.summary}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {report.roasDiagnosis.factors.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {report.roasDiagnosis.factors.map((f) => {
                    const isPrimary = report.roasDiagnosis.primaryDriver === f.factor;
                    return (
                      <div
                        key={f.factor}
                        className={`rounded-[8px] border p-4 ${
                          isPrimary
                            ? "border-[var(--brand-orange)] bg-[var(--brand-orange-subtle)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                            {f.factor}
                          </span>
                          {isPrimary ? <Badge variant="warning">Primary</Badge> : null}
                        </div>
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">{f.label}</p>
                        <p className="mt-2 tabular-nums text-[20px] font-semibold text-[var(--text-primary)]">
                          {f.percentChange > 0 ? "+" : ""}
                          {f.percentChange.toFixed(1)}%
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                          Δln: {f.logContribution > 0 ? "+" : ""}
                          {f.logContribution.toFixed(4)}
                          {f.shareOfDropPercent !== null
                            ? ` · ${f.shareOfDropPercent.toFixed(1)}% of drop`
                            : ""}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {report.roasDiagnosis.suggestions.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Rule-Based Optimization Suggestions
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {report.roasDiagnosis.suggestions.map((s, idx) => (
                      <div
                        key={idx}
                        className="rounded-[8px] border border-[var(--border-subtle)] border-l-[3px] border-l-[var(--brand-orange)] bg-[var(--bg-surface)] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="neutral">Rule-based</Badge>
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            trigger: {s.triggerMetric}
                          </span>
                        </div>
                        <p className="mt-2 text-[14px] font-semibold text-[var(--text-primary)]">
                          {s.title}
                        </p>
                        <p className="mt-1 text-[12px] leading-[1.5] text-[var(--text-secondary)]">
                          {s.rationale}
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[12px] text-[var(--text-primary)]">
                          {s.actions.map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Q1: Monthly Spend Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Spend Breakdown</CardTitle>
              <CardDescription>
                Exact totals returned by Meta Marketing API insights.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    <th className="px-4 py-2.5">Month</th>
                    <th className="px-4 py-2.5 text-right">Spend</th>
                    <th className="px-4 py-2.5 text-right">Impressions</th>
                    <th className="px-4 py-2.5 text-right">Clicks</th>
                    <th className="px-4 py-2.5 text-right">Link Clicks</th>
                    <th className="px-4 py-2.5 text-right">Avg Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {report.spendSummary.monthly.map((m) => (
                    <tr
                      key={m.month}
                      className="border-b border-[var(--border-subtle)] last:border-b-0"
                    >
                      <td className="px-4 py-3 font-mono font-medium">{m.month}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatMoney(m.spend, report.currency)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {m.impressions.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {m.clicks.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {m.inlineLinkClicks !== null ? m.inlineLinkClicks.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {m.avgFrequency !== null ? m.avgFrequency.toFixed(2) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Campaign Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Top Campaigns</CardTitle>
              <CardDescription>
                Classified by Meta objective and observed conversions.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    <th className="px-4 py-2.5">Campaign</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5 text-right">Spend</th>
                    <th className="px-4 py-2.5 text-right">Clicks</th>
                    <th className="px-4 py-2.5 text-right">Leads</th>
                    <th className="px-4 py-2.5 text-right">Purchases</th>
                    <th className="px-4 py-2.5 text-right">ROAS</th>
                  </tr>
                </thead>
                <tbody>
                  {report.spendSummary.topCampaigns.map((c) => (
                    <tr
                      key={c.campaignId}
                      className="border-b border-[var(--border-subtle)] last:border-b-0"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                        {c.campaignName}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="neutral">{c.classification}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatMoney(c.spend, report.currency)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {c.clicks.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {c.leads !== null ? c.leads.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {c.purchases !== null ? c.purchases.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {c.roas !== null ? `${c.roas.toFixed(2)}x` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
