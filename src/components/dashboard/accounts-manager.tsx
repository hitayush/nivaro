"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, RefreshCw, Share2, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface AccountConnectionSummary {
  id: string;
  metaUserId: string;
  status: "ACTIVE" | "REAUTH_REQUIRED" | "REVOKED";
  scopes: string[];
  expiresAt: string | null;
}

export interface ConnectedSocialAccountItem {
  id: string;
  platform: "FACEBOOK_PAGE" | "INSTAGRAM_PROFESSIONAL";
  externalAccountId: string;
  displayName: string;
  username: string | null;
  lastSyncedAt: string | null;
}

interface DiscoveredPage {
  pageId: string;
  name: string;
  category: string | null;
  followersCount: number | null;
  instagramAccount: {
    igUserId: string;
    username: string | null;
    name: string | null;
    followersCount: number | null;
    mediaCount: number | null;
  } | null;
}

interface AccountsManagerProps {
  connections: AccountConnectionSummary[];
  accounts: ConnectedSocialAccountItem[];
  justConnected: boolean;
}

export function AccountsManager({
  connections,
  accounts,
  justConnected,
}: AccountsManagerProps) {
  const router = useRouter();
  const [discovering, setDiscovering] = useState(false);
  const [savingPageId, setSavingPageId] = useState<string | null>(null);
  const [auditingAccountId, setAuditingAccountId] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [discoveredPages, setDiscoveredPages] = useState<DiscoveredPage[] | null>(null);
  const [activeConnectionId, setActiveConnectionId] = useState<string | null>(
    connections.find((c) => c.status === "ACTIVE")?.id ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    justConnected
      ? "Meta account connected. Discover your authorized Facebook Pages and Instagram Professional accounts below."
      : null,
  );

  const activeConnection = connections.find((c) => c.status === "ACTIVE") ?? null;
  const reauthConnection = connections.find((c) => c.status === "REAUTH_REQUIRED") ?? null;

  async function handleDiscoverPages() {
    setError(null);
    setNotice(null);
    setDiscovering(true);
    try {
      const url = activeConnection
        ? `/api/social-accounts/discover?connectionId=${encodeURIComponent(activeConnection.id)}`
        : "/api/social-accounts/discover";
      const response = await fetch(url);
      const data = (await response.json()) as {
        connectionId?: string;
        pages?: DiscoveredPage[];
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to discover Meta pages");
        return;
      }
      setActiveConnectionId(data.connectionId ?? activeConnection?.id ?? null);
      setDiscoveredPages(data.pages ?? []);
      if ((data.pages ?? []).length === 0) {
        setNotice("No authorized Facebook Pages were returned for this Meta account.");
      }
    } catch {
      setError("Network error while contacting Meta Graph API.");
    } finally {
      setDiscovering(false);
    }
  }

  async function handleSelectPage(page: DiscoveredPage) {
    if (!activeConnectionId) return;
    setError(null);
    setNotice(null);
    setSavingPageId(page.pageId);
    try {
      const response = await fetch("/api/social-accounts/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connectionId: activeConnectionId,
          pageId: page.pageId,
          includeInstagram: Boolean(page.instagramAccount),
        }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to save selected social account");
        return;
      }
      setNotice(`Saved "${page.name}"${page.instagramAccount ? ` and @${page.instagramAccount.username ?? "instagram"}` : ""}.`);
      router.refresh();
    } catch {
      setError("Network error while saving account selection.");
    } finally {
      setSavingPageId(null);
    }
  }

  async function handleRunAudit(socialAccountId: string) {
    setError(null);
    setAuditingAccountId(socialAccountId);
    try {
      const response = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socialAccountId, windowDays: 30 }),
      });
      const data = (await response.json()) as {
        auditId?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.auditId) {
        setError(data.error?.message ?? "Unable to start audit");
        return;
      }
      router.push(`/dashboard/audits/${data.auditId}`);
    } catch {
      setError("Network error while starting audit.");
    } finally {
      setAuditingAccountId(null);
    }
  }

  async function handleDisconnect(connectionId: string) {
    setError(null);
    setDisconnectingId(connectionId);
    try {
      const response = await fetch("/api/integrations/meta/connection", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: { message?: string } };
        setError(data.error?.message ?? "Unable to disconnect Meta account");
        return;
      }
      setDiscoveredPages(null);
      setNotice("Meta connection disconnected and stored tokens revoked.");
      router.refresh();
    } catch {
      setError("Network error while disconnecting Meta.");
    } finally {
      setDisconnectingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {notice ? <Alert variant="info">{notice}</Alert> : null}
      {reauthConnection && !activeConnection ? (
        <Alert variant="warning">
          Your Meta authorization expired or was revoked. Reconnect Meta to resume syncing insights.
        </Alert>
      ) : null}

      {/* Meta Connection Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                <Share2 className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>Meta Graph API Connection</CardTitle>
                  {activeConnection ? (
                    <Badge variant="success">Connected</Badge>
                  ) : reauthConnection ? (
                    <Badge variant="warning">Reauth Required</Badge>
                  ) : (
                    <Badge variant="neutral">Not Connected</Badge>
                  )}
                </div>
                <CardDescription className="mt-1">
                  Read-only Facebook Login OAuth (organic insights + Marketing API{" "}
                  <code className="font-mono">ads_read</code>) with AES-256-GCM encrypted token
                  storage.
                </CardDescription>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeConnection ? (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDiscoverPages}
                    disabled={discovering}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${discovering ? "animate-spin" : ""}`} />
                    {discovering ? "Discovering..." : "Discover Pages & IG"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDisconnect(activeConnection.id)}
                    disabled={disconnectingId === activeConnection.id}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Disconnect
                  </Button>
                </>
              ) : (
                <Link href="/api/integrations/meta/connect?redirectTo=/dashboard/accounts">
                  <Button variant="primary">
                    {reauthConnection ? "Reconnect Meta Account" : "Continue with Facebook OAuth"}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </CardHeader>
        {activeConnection ? (
          <CardContent className="border-t border-[var(--border-subtle)] pt-4 text-[12px] text-[var(--text-muted)]">
            Granted scopes:{" "}
            <span className="font-mono text-[var(--text-secondary)]">
              {activeConnection.scopes.join(", ")}
            </span>
          </CardContent>
        ) : null}
      </Card>

      {/* Discovered Pages Selection */}
      {discoveredPages && discoveredPages.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Select Authorized Accounts</CardTitle>
            <CardDescription>
              Choose a Facebook Page (and its linked Instagram Professional account, if connected)
              to add to your Nivaro workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {discoveredPages.map((page) => (
              <div
                key={page.pageId}
                className="flex flex-col justify-between gap-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold text-[var(--text-primary)]">{page.name}</p>
                    {page.category ? <Badge variant="neutral">{page.category}</Badge> : null}
                  </div>
                  <p className="text-[12px] text-[var(--text-muted)]">
                    Facebook Page ID: <span className="font-mono">{page.pageId}</span>
                    {page.followersCount !== null
                      ? ` · ${page.followersCount.toLocaleString()} followers`
                      : ""}
                  </p>
                  {page.instagramAccount ? (
                    <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--status-success-fg)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Linked Instagram: @{page.instagramAccount.username ?? page.instagramAccount.igUserId}
                    </p>
                  ) : (
                    <p className="text-[12px] text-[var(--text-muted)]">
                      No linked Instagram Professional account found on this Page.
                    </p>
                  )}
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleSelectPage(page)}
                  disabled={savingPageId === page.pageId}
                >
                  {savingPageId === page.pageId ? "Saving..." : "Add to Workspace"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* Connected Accounts List */}
      <Card>
        <CardHeader>
          <CardTitle>Workspace Social Accounts</CardTitle>
          <CardDescription>
            Accounts active in this organization. Trigger a 30-day deterministic + AI audit at any
            time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {accounts.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center text-[13px] text-[var(--text-muted)]">
              No social accounts selected yet. Connect Meta above and click{" "}
              <span className="font-medium text-[var(--text-primary)]">Discover Pages &amp; IG</span>.
            </p>
          ) : (
            <div className="space-y-3">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {account.displayName}
                      </p>
                      <Badge variant="neutral">
                        {account.platform === "INSTAGRAM_PROFESSIONAL"
                          ? "Instagram Professional"
                          : "Facebook Page"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-[12px] text-[var(--text-muted)]">
                      {account.username ? `@${account.username} · ` : ""}
                      ID: {account.externalAccountId}
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRunAudit(account.id)}
                    disabled={auditingAccountId === account.id}
                  >
                    {auditingAccountId === account.id ? "Starting..." : "Run 30d Audit"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
