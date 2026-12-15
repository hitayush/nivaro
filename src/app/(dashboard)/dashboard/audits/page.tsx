import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, ClipboardCheck } from "lucide-react";
import { RunAuditForm } from "@/components/dashboard/run-audit-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { listOrgAudits } from "@/modules/audits/service";
import { getSession } from "@/modules/auth/session";

function statusBadgeVariant(status: string): "success" | "warning" | "danger" | "info" | "neutral" {
  if (status === "COMPLETED") return "success";
  if (status === "COMPLETED_WITHOUT_AI") return "warning";
  if (status === "FAILED") return "danger";
  if (status === "PENDING" || status === "COLLECTING" || status === "SCORING" || status === "ANALYZING") {
    return "info";
  }
  return "neutral";
}

export default async function AuditsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [accounts, audits] = await Promise.all([
    db.socialAccount.findMany({
      where: { organizationId: session.organizationId, isActive: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, displayName: true, username: true, platform: true },
    }),
    listOrgAudits(session.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Audits
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            Trigger deterministic marketing audits and inspect historical AI-synthesized reports.
          </p>
        </div>
        <Link href="/dashboard/accounts">
          <Button variant="secondary" size="sm">
            Manage Accounts
          </Button>
        </Link>
      </div>

      {accounts.length > 0 ? (
        <Card className="p-5">
          <RunAuditForm accounts={accounts} />
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
              <ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <CardTitle>Connect an account to run your first audit</CardTitle>
            <CardDescription>
              Authorize Meta OAuth and select a Facebook Page or Instagram Professional account first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/accounts">
              <Button variant="primary">Go to Connected Accounts</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Audit History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Audit History</CardTitle>
          <CardDescription>Most recent 25 audits for this organization.</CardDescription>
        </CardHeader>
        <CardContent>
          {audits.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center text-[13px] text-[var(--text-muted)]">
              No audits have been run yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    <th className="px-4 py-2.5">Account</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Score</th>
                    <th className="px-4 py-2.5 text-right">Posts</th>
                    <th className="px-4 py-2.5">Created</th>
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
                        {audit.socialAccount.displayName}
                        <span className="ml-2 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                          {audit.socialAccount.platform === "INSTAGRAM_PROFESSIONAL" ? "IG" : "FB"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusBadgeVariant(audit.status)}>{audit.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-[var(--text-primary)]">
                        {audit.overallScore !== null ? `${audit.overallScore}/100` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                        {audit.postsAnalyzedCount}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        {new Date(audit.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/dashboard/audits/${audit.id}`}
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
