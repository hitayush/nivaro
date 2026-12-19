"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, RefreshCw, TrendingUp } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ConnectedAdAccountItem {
  id: string;
  externalAdAccountId: string;
  name: string;
  currency: string;
  timezoneName: string | null;
  accountStatus: number | null;
  lastSyncedAt: string | null;
}

export interface AdsAuditListItem {
  id: string;
  status: string;
  currency: string;
  totalSpend: string | null;
  leadClicks: number | null;
  clicksPerWeek: string | null;
  avgFrequency: string | null;
  roasStatus: string | null;
  windowStart: string;
  windowEnd: string;
  createdAt: string;
  adAccountName: string;
  externalAdAccountId: string;
}

interface DiscoveredAdAccount {
  externalAdAccountId: string;
  name: string;
  currency: string;
  accountStatus: number | null;
  timezoneName: string | null;
  amountSpent: string | null;
}

interface AdsManagerProps {
  hasActiveMetaConnection: boolean;
  activeConnectionId: string | null;
  adAccounts: ConnectedAdAccountItem[];
  audits: AdsAuditListItem[];
}

function formatMoney(value: string | number | null, currency: string): string {
  if (value === null || value === undefined) return "Unavailable";
  const num = Number(value);
  if (!Number.isFinite(num)) return "Unavailable";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toLocaleString()}`;
  }
}

function adAccountStatusLabel(code: number | null): string {
  switch (code) {
    case 1:
      return "Active";
    case 2:
      return "Disabled";
    case 3:
      return "Unsettled";
    case 7:
      return "Pending Review";
    default:
      return "Unknown";
  }
}

export function AdsManager({
  hasActiveMetaConnection,
  activeConnectionId,
  adAccounts,
  audits,
}: AdsManagerProps) {
  const router = useRouter();
  const [discovering, setDiscovering] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [discovered, setDiscovered] = useState<DiscoveredAdAccount[] | null>(null);
  const [connectionId, setConnectionId] = useState<string | null>(activeConnectionId);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleDiscoverAdAccounts() {
    setError(null);
    setNotice(null);
    setDiscovering(true);
    try {
      const url = activeConnectionId
        ? `/api/ad-accounts/discover?connectionId=${encodeURIComponent(activeConnectionId)}`
        : "/api/ad-accounts/discover";
      const response = await fetch(url);
      const data = (await response.json()) as {
        connectionId?: string;
        adAccounts?: DiscoveredAdAccount[];
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to discover Meta ad accounts.");
        return;
      }
      setConnectionId(data.connectionId ?? activeConnectionId);
      setDiscovered(data.adAccounts ?? []);
      if ((data.adAccounts ?? []).length === 0) {
        setNotice(
          "No ad accounts were returned. Verify your Meta connection has the ads_read permission and access to an ad account.",
        );
      }
    } catch {
      setError("Network error while contacting Meta Marketing API.");
    } finally {
      setDiscovering(false);
    }
  }

  async function handleSelectAdAccount(acct: DiscoveredAdAccount) {
    if (!connectionId) return;
    setError(null);
    setNotice(null);
    setSavingId(acct.externalAdAccountId);
    try {
      const response = await fetch("/api/ad-accounts/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connectionId,
          externalAdAccountId: acct.externalAdAccountId,
        }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to save ad account.");
        return;
      }
      setNotice(`Added "${acct.name}" (${acct.externalAdAccountId}) to workspace.`);
      router.refresh();
    } catch {
      setError("Network error while saving ad account.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleRunAdsAudit(adAccountId: string) {
    setError(null);
    setRunningId(adAccountId);
    try {
      const response = await fetch("/api/ads-audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adAccountId, windowDays: 90 }),
      });
      const data = (await response.json()) as {
        adsAuditId?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.adsAuditId) {
        setError(data.error?.message ?? "Unable to run 90-day ads audit.");
        return;
      }
      router.push(`/dashboard/ads/${data.adsAuditId}`);
    } catch {
      setError("Network error while running ads audit.");
    } finally {
      setRunningId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {notice ? <Alert variant="info">{notice}</Alert> : null}

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                <TrendingUp className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>Meta Marketing API (ads_read)</CardTitle>
                  <Badge variant={hasActiveMetaConnection ? "success" : "neutral"}>
                    {hasActiveMetaConnection ? "Connected" : "Connect Meta First"}
                  </Badge>
                </div>
                <CardDescription className="mt-1">
                  Pull 3 months of ad spend, lead clicks, click frequency, and sales campaign ROAS
                  drop diagnostics.
                </CardDescription>
              </div>
            </div>

            {hasActiveMetaConnection ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleDiscoverAdAccounts}
                disabled={discovering}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${discovering ? "animate-spin" : ""}`} />
                {discovering ? "Discovering..." : "Discover Ad Accounts"}
              </Button>
            ) : (
              <Link href="/api/integrations/meta/connect?redirectTo=/dashboard/ads">
                <Button variant="primary">Connect Meta Account</Button>
              </Link>
            )}
          </div>
        </CardHeader>
      </Card>

      {discovered && discovered.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Select Authorized Ad Accounts</CardTitle>
            <CardDescription>
              Choose the Meta ad account to audit over the last 90 days.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {discovered.map((acct) => (
              <div
                key={acct.externalAdAccountId}
                className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                      {acct.name}
                    </p>
                    <Badge variant={acct.accountStatus === 1 ? "success" : "neutral"}>
                      {adAccountStatusLabel(acct.accountStatus)}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[12px] text-[var(--text-muted)]">
                    {acct.externalAdAccountId} · {acct.currency}
                    {acct.timezoneName ? ` · ${acct.timezoneName}` : ""}
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleSelectAdAccount(acct)}
                  disabled={savingId === acct.externalAdAccountId}
                >
                  {savingId === acct.externalAdAccountId ? "Adding..." : "Add to Workspace"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Workspace Ad Accounts</CardTitle>
          <CardDescription>
            Run a deterministic 90-day Marketing API audit for spend, leads, click frequency, and
            ROAS diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {adAccounts.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center text-[13px] text-[var(--text-muted)]">
              No ad accounts added yet. Click{" "}
              <span className="font-medium text-[var(--text-primary)]">Discover Ad Accounts</span>{" "}
              above.
            </p>
          ) : (
            <div className="space-y-3">
              {adAccounts.map((acct) => (
                <div
                  key={acct.id}
                  className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {acct.name}
                      </p>
                      <Badge variant="neutral">{acct.currency}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-[12px] text-[var(--text-muted)]">
                      {acct.externalAdAccountId}
                      {acct.lastSyncedAt
                        ? ` · Last synced ${new Date(acct.lastSyncedAt).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRunAdsAudit(acct.id)}
                    disabled={runningId === acct.id}
                  >
                    {runningId === acct.id ? "Fetching 90d data..." : "Run 90d Ads Audit"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Paid Ads Audit History</CardTitle>
          <CardDescription>Most recent 25 Marketing API audits.</CardDescription>
        </CardHeader>
        <CardContent>
          {audits.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center text-[13px] text-[var(--text-muted)]">
              No paid ads audits run yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    <th className="px-4 py-2.5">Ad Account</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">3m Spend</th>
                    <th className="px-4 py-2.5 text-right">Lead Clicks</th>
                    <th className="px-4 py-2.5 text-right">Meta Freq</th>
                    <th className="px-4 py-2.5">ROAS</th>
                    <th className="px-4 py-2.5 text-right">Report</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.map((audit) => (
                    <tr
                      key={audit.id}
                      className="border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[#FAF9F6]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                        {audit.adAccountName}
                        <span className="ml-2 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                          {audit.externalAdAccountId}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            audit.status === "COMPLETED"
                              ? "success"
                              : audit.status === "FAILED"
                                ? "danger"
                                : "info"
                          }
                        >
                          {audit.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium">
                        {formatMoney(audit.totalSpend, audit.currency)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                        {audit.leadClicks !== null ? audit.leadClicks.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                        {audit.avgFrequency !== null ? Number(audit.avgFrequency).toFixed(2) : "—"}
                      </td>
                      <td className="px-4 py-3 text-[12px] text-[var(--text-muted)]">
                        {audit.roasStatus ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/dashboard/ads/${audit.id}`}
                          className="inline-flex items-center gap-1 font-medium text-[var(--brand-orange-text)] hover:underline"
                        >
                          View <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
