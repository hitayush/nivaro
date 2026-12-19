"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  LogOut,
  Settings,
  Share2,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  organizationName: string;
  userName: string;
  userEmail: string;
  children: ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: BarChart3 },
  { href: "/dashboard/ads", label: "Ads & ROAS", icon: TrendingUp },
  { href: "/dashboard/audits", label: "Audits", icon: ClipboardCheck },
  { href: "/dashboard/accounts", label: "Accounts", icon: Share2 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  organizationName,
  userName,
  userEmail,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)]">
      {/* Deep Black Sidebar with White Navigation & Orange Active Highlight */}
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-[var(--brand-black-border)] bg-[var(--brand-black)] text-[var(--text-on-dark)] md:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-[var(--brand-black-border)] px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--brand-orange)] text-xs font-semibold text-white">
            N
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-white">
            Nivaro
          </span>
        </div>

        <div className="border-b border-[var(--brand-black-border)] px-3 py-3">
          <div className="flex items-center gap-2 rounded-[6px] bg-[var(--brand-black-elevated)] px-2.5 py-2">
            <Building2 className="h-4 w-4 shrink-0 text-[var(--text-on-dark-muted)]" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-white">{organizationName}</p>
              <p className="truncate text-[11px] text-[var(--text-on-dark-muted)]">Workspace</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex h-9 items-center gap-2.5 rounded-[6px] px-2.5 text-[14px] transition-colors duration-150",
                  isActive
                    ? "bg-[var(--brand-black-elevated)] font-medium text-white"
                    : "text-[#D4D4D4] hover:bg-[var(--brand-black-elevated)] hover:text-white",
                )}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[var(--brand-orange)]"
                  />
                ) : null}
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[var(--brand-orange)]" : "text-[var(--text-on-dark-muted)]",
                  )}
                  strokeWidth={1.75}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--brand-black-border)] p-3">
          <div className="mb-2 px-2">
            <p className="truncate text-[13px] font-medium text-white">{userName}</p>
            <p className="truncate text-[12px] text-[var(--text-on-dark-muted)]">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-[13px] text-[#D4D4D4] transition-colors duration-150 hover:bg-[var(--brand-black-elevated)] hover:text-white"
          >
            <LogOut className="h-4 w-4 text-[var(--text-on-dark-muted)]" strokeWidth={1.75} />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6">
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-muted)]">
            <span>{organizationName}</span>
            <span>/</span>
            <span className="font-medium text-[var(--text-primary)]">Dashboard</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/api/integrations/meta/connect">
              <Button size="sm" variant="primary">
                + Connect Meta
              </Button>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
