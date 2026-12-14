import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Workspace Settings
        </h1>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Organization details, Meta OAuth status, and plan overview.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Current Plan</CardTitle>
            <Badge variant="neutral">Free · MVP</Badge>
          </div>
          <CardDescription>
            Subscription billing and agency team tiers are scheduled for Version 2.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-[13px] text-[var(--text-secondary)]">
          All organization data is strictly isolated by <code className="font-mono">organizationId</code>.
        </CardContent>
      </Card>
    </div>
  );
}
