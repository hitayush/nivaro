export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-24 text-center">
      <span className="mb-4 inline-flex items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
        Deterministic Metrics + Claude AI
      </span>
      <h1 className="text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
        Nivaro Foundation Ready
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
        Next.js App Router, strict TypeScript, Tailwind CSS design tokens, Zod validation, and
        Prisma ORM are initialized. Ready for modular MVP implementation.
      </p>
    </main>
  );
}
