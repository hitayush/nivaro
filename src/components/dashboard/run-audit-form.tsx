"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface SelectableAccount {
  id: string;
  displayName: string;
  username: string | null;
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
}

export function RunAuditForm({ accounts }: { accounts: SelectableAccount[] }) {
  const router = useRouter();
  const [socialAccountId, setSocialAccountId] = useState(accounts[0]?.id ?? "");
  const [windowDays, setWindowDays] = useState<30 | 90>(30);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!socialAccountId) return;
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socialAccountId, windowDays }),
      });
      const data = (await response.json()) as {
        auditId?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.auditId) {
        setError(data.error?.message ?? "Unable to trigger audit");
        return;
      }
      router.push(`/dashboard/audits/${data.auditId}`);
    } catch {
      setError("Network error while starting audit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error ? <Alert variant="error">{error}</Alert> : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <label
            htmlFor="socialAccountId"
            className="block text-[12px] font-medium text-[var(--text-primary)]"
          >
            Social Account
          </label>
          <select
            id="socialAccountId"
            value={socialAccountId}
            onChange={(e) => setSocialAccountId(e.target.value)}
            className="h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--text-primary)] focus-visible:border-[var(--brand-black)] focus-visible:outline-none"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.displayName} (
                {acc.platform === "INSTAGRAM_PROFESSIONAL" ? "Instagram" : "Facebook Page"})
              </option>
            ))}
          </select>
        </div>

        <div className="w-full space-y-1.5 sm:w-40">
          <label
            htmlFor="windowDays"
            className="block text-[12px] font-medium text-[var(--text-primary)]"
          >
            Lookback Window
          </label>
          <select
            id="windowDays"
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value) === 90 ? 90 : 30)}
            className="h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--text-primary)] focus-visible:border-[var(--brand-black)] focus-visible:outline-none"
          >
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={submitting || !socialAccountId}>
          {submitting ? "Starting..." : "Run New Audit"}
        </Button>
      </div>
    </form>
  );
}
