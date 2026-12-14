import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-24 text-center">
      <span className="mb-4 inline-flex items-center rounded-full border border-[var(--brand-orange-border)] bg-[var(--brand-orange-subtle)] px-3 py-1 text-xs font-medium text-[var(--brand-orange-text)]">
        Deterministic Metrics + Claude AI
      </span>
      <h1 className="text-[44px] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]">
        Social media audits backed by verified data, not guesswork.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
        Nivaro connects your Facebook Pages and Instagram Professional accounts, computes
        deterministic marketing metrics, and delivers prioritized AI recommendations.
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Link
          href="/signup"
          className="inline-flex h-[42px] items-center justify-center rounded-[8px] bg-[var(--brand-orange)] px-[18px] text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(23,23,23,0.06)] transition-colors hover:bg-[var(--brand-orange-hover)]"
        >
          Create workspace
        </Link>
        <Link
          href="/login"
          className="inline-flex h-[42px] items-center justify-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-[18px] text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
