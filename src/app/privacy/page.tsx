import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — Nivaro",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-[var(--text-primary)]">
      <Link
        href="/"
        className="text-[13px] font-medium text-[var(--brand-orange-text)] hover:underline"
      >
        ← Back to Nivaro
      </Link>
      <h1 className="mt-4 text-[32px] font-semibold tracking-[-0.02em]">Privacy Policy</h1>
      <p className="mt-2 text-[14px] text-[var(--text-muted)]">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-[15px] leading-[1.7] text-[var(--text-secondary)]">
        <section>
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
            1. Data We Access
          </h2>
          <p className="mt-2">
            When you connect your Meta account via Facebook Login OAuth, Nivaro requests read-only
            access to your authorized Facebook Pages, linked Instagram Professional accounts,
            organic content insights, and Meta Ad Accounts (<code>ads_read</code>,{" "}
            <code>read_insights</code>, <code>pages_show_list</code>,{" "}
            <code>pages_read_engagement</code>, <code>instagram_basic</code>, and{" "}
            <code>instagram_manage_insights</code>). Nivaro never posts, modifies ads, or sends
            messages on your behalf.
          </p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
            2. How We Protect Tokens &amp; Data
          </h2>
          <p className="mt-2">
            All Meta access tokens are encrypted at rest using AES-256-GCM before storage in
            PostgreSQL. Tokens are decrypted only on the server to fetch authorized metrics and are
            never exposed to browser clients or third-party analytics trackers.
          </p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
            3. Use of AI Recommendations
          </h2>
          <p className="mt-2">
            When AI recommendations are enabled, only summarized, deterministically computed audit
            metrics (not raw Meta access tokens or personal contact information) are sent to the
            configured AI provider to generate marketing strategy recommendations.
          </p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
            4. Revoking Access &amp; Data Deletion
          </h2>
          <p className="mt-2">
            You can disconnect your Meta account at any time from{" "}
            <strong>Dashboard → Accounts</strong>, which immediately clears stored access tokens and
            deactivates connected pages and ad accounts. You can also remove Nivaro in your
            Facebook Business Integrations settings; Meta automatically triggers our deletion
            callback. See our{" "}
            <Link
              href="/data-deletion"
              className="font-medium text-[var(--brand-orange-text)] hover:underline"
            >
              Data Deletion Instructions
            </Link>{" "}
            for details.
          </p>
        </section>
      </div>
    </main>
  );
}
