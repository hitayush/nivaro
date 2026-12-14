import { Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Overview
        </h1>
        <p className="text-[14px] text-[var(--text-secondary)]">
          Connect your Meta account to discover authorized Facebook Pages and Instagram Professional
          accounts and run your first deterministic audit.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <Share2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="flex items-center gap-2">
            <CardTitle>No social accounts connected yet</CardTitle>
            <Badge variant="info">Phase 2 Next</Badge>
          </div>
          <CardDescription>
            Once Meta OAuth is connected, Nivaro will compute verified engagement, reach, and
            cadence metrics before synthesizing recommendations with Claude.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="primary" disabled>
            Connect Meta Account (Coming in Phase 2)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
