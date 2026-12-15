import { redirect } from "next/navigation";
import { AccountsManager } from "@/components/dashboard/accounts-manager";
import { db } from "@/lib/db";
import { getSession } from "@/modules/auth/session";

export default async function AccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ metaConnected?: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const params = await searchParams;

  const [connections, accounts] = await Promise.all([
    db.metaConnection.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        metaUserId: true,
        status: true,
        scopes: true,
        expiresAt: true,
      },
    }),
    db.socialAccount.findMany({
      where: { organizationId: session.organizationId, isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        platform: true,
        externalAccountId: true,
        displayName: true,
        username: true,
        lastSyncedAt: true,
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Connected Social Accounts
        </h1>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Manage authorized Facebook Pages and linked Instagram Professional accounts for this
          organization.
        </p>
      </div>

      <AccountsManager
        connections={connections.map((c) => ({
          ...c,
          expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
        }))}
        accounts={accounts.map((a) => ({
          ...a,
          lastSyncedAt: a.lastSyncedAt ? a.lastSyncedAt.toISOString() : null,
        }))}
        justConnected={params.metaConnected === "true"}
      />
    </div>
  );
}
