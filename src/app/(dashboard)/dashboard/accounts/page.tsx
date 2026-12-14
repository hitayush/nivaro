import Link from "next/link";
import { Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AccountsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Connected Social Accounts
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            Manage authorized Facebook Pages and linked Instagram Professional accounts for this
            organization.
          </p>
        </div>
        <Link href="/api/integrations/meta/connect">
          <Button variant="primary">Connect Meta Account</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <Share2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="flex items-center gap-2">
            <CardTitle>Meta Graph API Integration</CardTitle>
            <Badge variant="neutral">Not Connected</Badge>
          </div>
          <CardDescription>
            Nivaro requests read-only scopes (pages_show_list, pages_read_engagement,
            read_insights, instagram_basic, instagram_manage_insights) and encrypts tokens at rest
            with AES-256-GCM.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/api/integrations/meta/connect">
            <Button variant="primary">Continue with Facebook OAuth</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
