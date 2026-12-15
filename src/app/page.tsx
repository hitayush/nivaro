import Link from "next/link";
import {
  ArrowRight,
  BarChart2,
  Building2,
  CalendarClock,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { AuditReportPreview } from "@/components/marketing/audit-report-preview";
import { LandingNav } from "@/components/marketing/landing-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const howItWorksSteps = [
  {
    step: "01",
    title: "Connect Meta OAuth",
    description:
      "Authorize read-only Facebook Login access, then select your Facebook Page and linked Instagram Professional account. Tokens are encrypted server-side with AES-256-GCM.",
  },
  {
    step: "02",
    title: "Deterministic Audit Engine",
    description:
      "Nivaro fetches your authorized posts and insights, then computes verified KPIs and 0–100 pillar scores mathematically. Unavailable Meta metrics are never faked as zero.",
  },
  {
    step: "03",
    title: "Claude AI Recommendations",
    description:
      "Claude receives only your verified, structured metrics—never inventing numbers—and returns prioritized actions tied directly to the underlying metric keys.",
  },
];

const evaluationPillars = [
  {
    icon: TrendingUp,
    title: "Reach & Discovery",
    weight: "30% weight",
    description:
      "Evaluates average views and reach per post relative to follower base across Meta Graph API v22.0 insights.",
  },
  {
    icon: BarChart2,
    title: "Engagement Quality",
    weight: "35% weight",
    description:
      "Measures verified engagement rate plus high-intent interactions (saves and shares) across recent media.",
  },
  {
    icon: CalendarClock,
    title: "Content Consistency",
    weight: "20% weight",
    description:
      "Tracks weekly publishing cadence over your 30-day or 90-day audit window against steady growth benchmarks.",
  },
  {
    icon: Layers,
    title: "Format Diversity",
    weight: "15% weight",
    description:
      "Compares distribution and performance across Reels, Carousels, Video, and Static posts to spot format gaps.",
  },
];

const audiences = [
  {
    icon: Building2,
    title: "Small & Medium Businesses",
    description:
      "Replace guesswork and fragmented Meta Business Suite tabs with a single, plain-English diagnostic of what is working and what to publish next.",
    highlights: ["Clear 0–100 health score", "Prioritized weekly action steps"],
  },
  {
    icon: Users,
    title: "Digital Marketing Agencies",
    description:
      "Manage isolated client organizations with transparent, verifiable audit metrics you can stand behind in client reviews—without per-seat bloat.",
    highlights: ["Organization-level isolation", "Fact vs. AI provenance"],
  },
  {
    icon: Sparkles,
    title: "Social Media Managers",
    description:
      "Spot format winners, cadence dips, and high-save posts in minutes instead of stitching spreadsheets every month.",
    highlights: ["Reels vs. Carousel vs. Static view", "30-day & 90-day windows"],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <LandingNav />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-[1120px] px-6 pt-16 pb-12 md:pt-24 md:pb-16">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="info" className="mb-5">
              Facebook Pages &amp; Instagram Professional Audits
            </Badge>

            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[48px] md:text-[54px]">
              Social media audits backed by verified data, not guesswork.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-[1.6] text-[var(--text-secondary)] sm:text-[18px]">
              Nivaro connects your Facebook Page and Instagram Professional account, calculates
              deterministic performance scores, and synthesizes prioritized AI recommendations
              grounded strictly in your real metrics.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  See how it works
                </Button>
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-success-fg)]" />
                Read-only Meta OAuth
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" />
                Zero invented LLM metrics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" />
                Isolated organization workspaces
              </span>
            </div>
          </div>

          {/* Visual Preview of an Audit Report */}
          <div className="mt-12 md:mt-16">
            <AuditReportPreview />
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 md:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-orange-text)]">
                How it works
              </p>
              <h2 className="mt-2 text-[28px] font-semibold leading-[1.16] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[34px]">
                From Meta connection to an actionable audit in three steps.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
                Every score is computed deterministically before Claude ever sees your data, so you
                can always separate measured fact from strategic advice.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {howItWorksSteps.map((item) => (
                <Card key={item.step} className="bg-[var(--bg-canvas)] p-6">
                  <span className="font-mono text-[12px] font-semibold text-[var(--brand-orange-text)]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-[18px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* What It Evaluates */}
        <section id="what-it-evaluates" className="border-t border-[var(--border-subtle)] py-16 md:py-24">
          <div className="mx-auto max-w-[1120px] px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-orange-text)]">
                  What it evaluates
                </p>
                <h2 className="mt-2 text-[28px] font-semibold leading-[1.16] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[34px]">
                  Four weighted pillars. Zero hidden math.
                </h2>
              </div>
              <p className="max-w-sm text-[13px] leading-[1.55] text-[var(--text-muted)]">
                If Meta limits a metric (such as accounts under 100 followers), Nivaro marks it{" "}
                <span className="font-medium text-[var(--text-primary)]">Unavailable</span> rather
                than showing 0.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {evaluationPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card key={pillar.title} className="flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {pillar.weight}
                        </span>
                      </div>
                      <h3 className="mt-4 text-[16px] font-semibold text-[var(--text-primary)]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                        {pillar.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Who It Helps */}
        <section
          id="who-it-helps"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 md:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-orange-text)]">
                Who it helps
              </p>
              <h2 className="mt-2 text-[28px] font-semibold leading-[1.16] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[34px]">
                Built for teams that need clarity, not vanity dashboards.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {audiences.map((audience) => {
                const Icon = audience.icon;
                return (
                  <Card key={audience.title} className="bg-[var(--bg-canvas)] p-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[var(--brand-black)] text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <h3 className="mt-4 text-[17px] font-semibold text-[var(--text-primary)]">
                      {audience.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                      {audience.description}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
                      {audience.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-center gap-2 text-[13px] text-[var(--text-primary)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-orange)]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Editorial CTA Band */}
        <section className="border-t border-[var(--border-subtle)] py-16 md:py-20">
          <div className="mx-auto max-w-[1120px] px-6">
            <div className="flex flex-col items-start justify-between gap-8 rounded-[12px] bg-[var(--brand-black)] px-8 py-12 text-white md:flex-row md:items-center md:px-12">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--brand-orange)]">
                  Ready in minutes
                </p>
                <h2 className="mt-2 text-[28px] font-semibold leading-[1.18] tracking-[-0.025em] text-white">
                  Run your first Facebook &amp; Instagram audit today.
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.55] text-[#D4D4D4]">
                  Create an isolated organization workspace, connect Meta via read-only OAuth, and
                  inspect your deterministic health score.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link href="/signup" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Get started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full border-[#3A3A3A] bg-[#242424] text-white hover:bg-[#2E2E2E] sm:w-auto"
                  >
                    Log in
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-10">
        <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--brand-orange)] text-[11px] font-semibold text-white">
              N
            </span>
            <span className="text-[14px] font-semibold text-[var(--text-primary)]">Nivaro</span>
            <span className="text-[13px] text-[var(--text-muted)]">
              · Social Media Marketing Intelligence
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[var(--text-secondary)]">
            <a href="#how-it-works" className="hover:text-[var(--text-primary)]">
              How it works
            </a>
            <a href="#what-it-evaluates" className="hover:text-[var(--text-primary)]">
              What it evaluates
            </a>
            <Link href="/login" className="hover:text-[var(--text-primary)]">
              Log in
            </Link>
            <Link href="/signup" className="font-medium text-[var(--brand-orange-text)] hover:underline">
              Get started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
