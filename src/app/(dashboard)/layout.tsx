import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentAuthContext } from "@/modules/auth/service";
import { getSession } from "@/modules/auth/session";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  let context;
  try {
    context = await getCurrentAuthContext(session.userId, session.organizationId);
  } catch {
    redirect("/login");
  }

  const activeOrg =
    context.organizations.find((org) => org.id === context.activeOrganizationId) ??
    context.organizations[0];

  if (!activeOrg) {
    redirect("/login");
  }

  return (
    <AppShell
      organizationName={activeOrg.name}
      userName={context.user.name}
      userEmail={context.user.email}
    >
      {children}
    </AppShell>
  );
}
