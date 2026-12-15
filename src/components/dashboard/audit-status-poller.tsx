"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PIPELINE_STAGES = [
  { key: "PENDING", label: "Queuing audit job" },
  { key: "COLLECTING", label: "Fetching authorized Meta insights & media" },
  { key: "SCORING", label: "Computing deterministic KPIs & pillar scores" },
  { key: "ANALYZING", label: "Synthesizing structured recommendations via Claude" },
] as const;

export function AuditStatusPoller({
  auditId,
  initialStatus,
}: {
  auditId: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    const activeStates = new Set(["PENDING", "COLLECTING", "SCORING", "ANALYZING"]);
    if (!activeStates.has(status)) {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const response = await fetch(`/api/audits/${auditId}/status`);
        if (!response.ok) return;
        const data = (await response.json()) as { status?: string };
        if (data.status && data.status !== status) {
          setStatus(data.status);
          if (!activeStates.has(data.status)) {
            router.refresh();
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [auditId, status, router]);

  const currentIdx = PIPELINE_STAGES.findIndex((s) => s.key === status);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Pipeline Running</CardTitle>
        <CardDescription>
          Nivaro is collecting verified Meta data and computing your deterministic score.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {PIPELINE_STAGES.map((stage, idx) => {
          const isDone = currentIdx > idx;
          const isCurrent = currentIdx === idx;
          return (
            <div
              key={stage.key}
              className="flex items-center gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3"
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success-fg)]" />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--brand-orange)]" />
              ) : (
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--bg-muted)]" />
              )}
              <span
                className={
                  isCurrent
                    ? "text-[13px] font-semibold text-[var(--text-primary)]"
                    : "text-[13px] text-[var(--text-secondary)]"
                }
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function RetryAiButton({ auditId }: { auditId: string }) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRetry() {
    setError(null);
    setRetrying(true);
    try {
      const response = await fetch(`/api/audits/${auditId}/retry-ai`, { method: "POST" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: { message?: string } };
        setError(data.error?.message ?? "AI synthesis retry failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while retrying AI synthesis.");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="space-y-2">
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Button variant="primary" size="sm" onClick={handleRetry} disabled={retrying}>
        <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
        {retrying ? "Retrying Claude AI..." : "Retry AI Insights"}
      </Button>
    </div>
  );
}
