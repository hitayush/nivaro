# Marketing Website — Screen Specifications

**Route Group:** `app/(marketing)/` (Lenis smooth scroll enabled, synced with Framer Motion)  
**Design System:** [DESIGN.md](../DESIGN.md) (Light-first `#FAFAFB` / `#FFFFFF`, `#2563EB` primary accent, `Inter` + `Geist Mono`)  
**Stitch Project:** `Nivaro — AI Social Media Marketing Intelligence` *(screens pending Stitch generation after Design System confirmation)*

---

## 1. Landing Page (`/`)
1. **Navigation:** Sticky `64px` header (`--bg-surface`, `1px solid --border-subtle` bottom). Left: Nivaro wordmark. Center: `Features`, `Pricing`, `About`. Right: `Log in` (ghost) + `Start free audit` (primary `#2563EB` button).
2. **Hero Section:** Centered/split editorial layout (`1120px` max width). Eyebrow pill (`"Deterministic Metrics + Claude AI"`), `40px` `display-lg` headline, concise subhead, primary CTA (`Start Free Audit`) + secondary CTA (`View Sample Report`). Zero purple gradients.
3. **Product Preview:** Crisp framed browser/dashboard mockup (`1px solid --border-subtle`, `--shadow-md`, `--radius-lg`) showing a live-style Nivaro Audit Overview (labeled *"Sample Demo Audit"*) with overall score (`84/100`), 4 KPI cards, and a clean Recharts trend line.
4. **Features Grid:** 3-column bento/grid of 6 core capabilities (Meta OAuth Sync, Deterministic Scoring Engine, Claude AI Insights, Content Format Breakdown, Posting Consistency, Multi-Org Agency Workspaces).
5. **How It Works:** 3-step horizontal progression (`1. Connect Meta OAuth` → `2. Deterministic Audit` → `3. Actionable AI Roadmap`).
6. **Integrations:** Clean monochrome/official badge strip highlighting **Facebook Pages**, **Instagram Professional**, and **Anthropic Claude**.
7. **Benefits:** 2-column split comparing *Before Nivaro* (manual spreadsheets, 90-day silos, guesswork) vs. *With Nivaro* (automated scoring, verified metrics, prioritized actions).
8. **Pricing Preview:** 3-tier comparison cards (Starter, Growth, Agency) with `tabular-nums` pricing and a single highlighted recommended tier (`1px solid --accent-primary` + subtle `#EFF6FF` header tint).
9. **FAQ:** Clean single-column accordion (`1px solid --border-subtle` dividers) covering Meta permissions, data privacy, and AI accuracy.
10. **Footer:** 4-column structured footer (Product, Resources, Legal, Status) + copyright.

## 2. Features Page (`/features`)
- Deep-dive alternating 2-column sections for: Deterministic Audit Engine, Meta Graph API Ingestion, Claude Structured Recommendations, and Agency Multi-Organization Isolation.

## 3. Pricing Page (`/pricing`)
- Monthly/Annual toggle (`--bg-subtle` segmented control), 3-tier feature matrix table (`overflow-x-auto`), and transparent usage limits (organizations, connected accounts, audits/month).

## 4. About Page (`/about`)
- Nivaro mission ("Calm, verifiable marketing intelligence"), engineering principles (zero hallucinated metrics, privacy-first), and CTA to start an audit.
