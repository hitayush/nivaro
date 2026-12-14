import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuditsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Audit History
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            Review deterministic audit scores and AI-synthesized reports across your connected
            social accounts.
          </p>
        </div>
        <Link href="/dashboard/accounts">
          <Button variant="primary">Select Account to Audit</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="flex items-center gap-2">
            <CardTitle>No audits run yet</CardTitle>
            <Badge variant="neutral">Empty State</Badge>
          </div>
          <CardDescription>
            Connect a Facebook Page and Instagram Professional account to trigger your first
            30-day or 90-day audit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/api/integrations/meta/connect">
            <Button variant="primary">Connect Meta Account</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
