# Marketing Website — Screen Specifications

**Route Group:** `app/(marketing)/` (Lenis smooth scroll enabled, synced with Framer Motion)  
**Design System:** [DESIGN.md](../DESIGN.md) (v2.0.0 — Off-White `#F7F6F2` canvas, Pure White `#FFFFFF` cards, Deep Black `#171717` ink, Primary Orange `#FF6B35` CTAs, `Inter` + `Geist Mono`)  
**Stitch Project:** `projects/3014329401133503913` *(Note: existing Stitch design system `assets/11796306833544122843` awaits explicit approval before updating to Orange + Off-White + Black)*

---

## 1. Landing Page (`/`)
1. **Navigation:** Sticky `64px` header (`#F7F6F2` / `#FFFFFF`, `1px solid #E8E6E1` bottom). Left: Nivaro wordmark in `#171717`. Center: `Features`, `Pricing`, `About`. Right: `Log in` (ghost) + `Start free audit` (primary `#FF6B35` button).
2. **Hero Section:** Centered/split editorial layout (`1120px` max width) on Off-White (`#F7F6F2`). Eyebrow pill (`"Deterministic Metrics + Claude AI"`), `44px` `display-lg` Deep Black headline, concise subhead, primary CTA (`Start Free Audit` in `#FF6B35`) + secondary CTA (`View Sample Report` in `#171717` / white). Zero gradients.
3. **Product Preview:** Crisp framed browser/dashboard mockup (`1px solid --border-subtle`, `--shadow-md`, `--radius-lg`) showing a live-style Nivaro Audit Overview (labeled *"Sample Demo Audit"*) with overall score (`84/100`), 4 KPI cards, and a clean Recharts trend line.
4. **Features Grid:** 3-column bento/grid of 6 core capabilities (Meta OAuth Sync, Deterministic Scoring Engine, Claude AI Insights, Content Format Breakdown, Posting Consistency, Multi-Org Agency Workspaces).
5. **How It Works:** 3-step horizontal progression (`1. Connect Meta OAuth` → `2. Deterministic Audit` → `3. Actionable AI Roadmap`).
6. **Integrations:** Clean monochrome/official badge strip highlighting **Facebook Pages**, **Instagram Professional**, and **Anthropic Claude**.
7. **Benefits:** 2-column split comparing *Before Nivaro* (manual spreadsheets, 90-day silos, guesswork) vs. *With Nivaro* (automated scoring, verified metrics, prioritized actions).
8. **Pricing Preview:** 3-tier comparison cards (Starter, Growth, Agency) on Pure White (`#FFFFFF`) with `tabular-nums` pricing and a single highlighted recommended tier (`1px solid #171717` or `#FF6B35` top accent bar + `#FFF1EB` badge).
9. **FAQ:** Clean single-column accordion (`1px solid --border-subtle` dividers) covering Meta permissions, data privacy, and AI accuracy.
10. **Footer:** 4-column structured footer (Product, Resources, Legal, Status) + copyright.

## 2. Features Page (`/features`)
- Deep-dive alternating 2-column sections for: Deterministic Audit Engine, Meta Graph API Ingestion, Claude Structured Recommendations, and Agency Multi-Organization Isolation.

## 3. Pricing Page (`/pricing`)
- Monthly/Annual toggle (`--bg-subtle` segmented control), 3-tier feature matrix table (`overflow-x-auto`), and transparent usage limits (organizations, connected accounts, audits/month).

## 4. About Page (`/about`)
- Nivaro mission ("Calm, verifiable marketing intelligence"), engineering principles (zero hallucinated metrics, privacy-first), and CTA to start an audit.
