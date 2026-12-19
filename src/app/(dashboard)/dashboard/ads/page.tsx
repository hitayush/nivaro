import { redirect } from "next/navigation";
import { AdsManager } from "@/components/dashboard/ads-manager";
import { db } from "@/lib/db";
import { getSession } from "@/modules/auth/session";
import { listOrgAdAccounts, listOrgAdsAudits } from "@/modules/meta-ads/service";

export default async function AdsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [activeConnection, adAccounts, audits] = await Promise.all([
    db.metaConnection.findFirst({
      where: { organizationId: session.organizationId, status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    }),
    listOrgAdAccounts(session.organizationId),
    listOrgAdsAudits(session.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Meta Ads &amp; ROAS Diagnostics
        </h1>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Marketing API analytics for 3-month ad spend, lead clicks, click frequency, and sales
          campaign ROAS drop diagnosis.
        </p>
      </div>

      <AdsManager
        hasActiveMetaConnection={Boolean(activeConnection)}
        activeConnectionId={activeConnection?.id ?? null}
        adAccounts={adAccounts.map((a) => ({
          ...a,
          lastSyncedAt: a.lastSyncedAt ? a.lastSyncedAt.toISOString() : null,
        }))}
        audits={audits.map((a) => ({
          id: a.id,
          status: a.status,
          currency: a.currency,
          totalSpend: a.totalSpend !== null ? a.totalSpend.toString() : null,
          leadClicks: a.leadClicks,
          clicksPerWeek: a.clicksPerWeek !== null ? a.clicksPerWeek.toString() : null,
          avgFrequency: a.avgFrequency !== null ? a.avgFrequency.toString() : null,
          roasStatus: a.roasStatus,
          windowStart: a.windowStart.toISOString(),
          windowEnd: a.windowEnd.toISOString(),
          createdAt: a.createdAt.toISOString(),
          adAccountName: a.adAccount.name,
          externalAdAccountId: a.adAccount.externalAdAccountId,
        }))}
      />
    </div>
  );
}
