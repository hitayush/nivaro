import Link from "next/link";

export const metadata = {
  title: "Data Deletion — Nivaro",
};

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-[var(--text-primary)]">
      <Link
        href="/"
        className="text-[13px] font-medium text-[var(--brand-orange-text)] hover:underline"
      >
        ← Back to Nivaro
      </Link>
      <h1 className="mt-4 text-[32px] font-semibold tracking-[-0.02em]">
        Data Deletion Instructions
      </h1>

      {params.code ? (
        <div className="mt-6 rounded-[8px] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 text-[14px] text-[var(--status-success-fg)]">
          Your Meta data deletion request has been processed and stored Meta access tokens have been
          revoked. Confirmation code:{" "}
          <span className="font-mono font-semibold">{params.code}</span>
        </div>
      ) : null}

      <div className="mt-8 space-y-5 text-[15px] leading-[1.7] text-[var(--text-secondary)]">
        <p>You can remove your Meta connection and delete stored access tokens in two ways:</p>
        <ol className="list-decimal space-y-3 pl-5">
          <li>
            <strong>Inside Nivaro:</strong> Open <strong>Dashboard → Accounts</strong> and click{" "}
            <strong>Disconnect</strong> next to your Meta connection. This immediately wipes
            encrypted user/page tokens and deactivates linked Facebook Pages, Instagram accounts,
            and Meta ad accounts.
          </li>
          <li>
            <strong>From Facebook Settings:</strong> Go to Facebook{" "}
            <em>Settings &amp; Privacy → Settings → Business Integrations</em>, select{" "}
            <strong>Nivaro</strong>, and click <strong>Remove</strong>. Meta will automatically call
            our signed deletion callback endpoint to revoke and wipe your tokens.
          </li>
        </ol>
      </div>
    </main>
  );
}
