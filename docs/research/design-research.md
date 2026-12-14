# Design Research — Nivaro Visual & UX System

**Date:** 2026-12-14  
**Scope:** Pre-implementation design system research for **Nivaro** (AI-powered social media marketing intelligence, audit, and automation platform).  
**Sources Analyzed:**
1. `VoltAgent/awesome-design-md` (`design-md/` collection — 130+ system analyses)
2. **UI UX Pro Max** (`search.py` domain & design-system database)

---

## 1. Awesome DESIGN.md Reference Analysis

From `awesome-design-md/design-md/`, six references were selected and studied for their relevance to a high-trust, data-rich B2B SaaS platform:

| Reference | Core Strengths Observed | What Nivaro Adopts | What Nivaro Rejects |
| :--- | :--- | :--- | :--- |
| **Linear** (`linear.app`) | `1px` hairline borders, tight negative display tracking (`-0.02em` to `-0.03em`), single chromatic accent reserved strictly for primary CTAs, focus rings, and active state. | Hairline border discipline, accent restraint, crisp 6px–8px interactive radii, zero decorative color noise. | Pure near-black (`#010102`) default canvas (Nivaro is light-first for long-form marketing audit readability). |
| **Stripe** (`stripe`) | `font-feature-settings: "tnum"` on all numeric/financial figures, `#ffffff` cards over `#f6f9fc` soft canvas, clear responsive breakpoints and `44×44px` mobile touch targets. | Tabular numerals for every KPI, audit score, and table column; light surface-over-canvas separation; strict touch-target minimums. | Heavy hero gradient meshes and ultra-light `300` display weights that reduce dashboard scannability. |
| **Vercel** (`vercel`) | Stark neutral light canvas (`#ffffff`, `#fafafa`), `Geist`/`Inter` + monospace technical pairing, stacked subtle hairline-ring shadows instead of heavy Material drops. | Neutral light palette, monospace for `@handles`/IDs/timestamps, calm multi-layer micro-shadows, `600` max display weight. | Monochrome-only primary CTAs (Nivaro uses restrained cobalt blue `#2563EB` for primary action clarity). |
| **Claude** (`claude`) | Calm editorial clarity, generous `1.55` body line-height, humanist approachability without neon/purple "AI" tropes. | Calm, trustworthy AI presentation—clearly separating verified facts from AI recommendations without hype. | Warm cream/terracotta palette (Nivaro uses cool neutral slate + cobalt blue). |
| **Mixpanel** (`mixpanel`) | Pale `#fafafa` canvas with `#ffffff` hairline-ruled data cards, clear stat typography, structured analytics hierarchy. | Clean white-on-off-white analytics card framing and high-contrast stat numerals. | Prismatic violet/coral backdrops behind product UI. |
| **PostHog** (`posthog`) | Dense, honest product-analytics card framing (`#ffffff` cards with thin borders) and accessible semantic status accents (`blue`, `green`, `red`, `amber`). | Functional, uncluttered analytics card hierarchy and clear semantic status pairing. | Playful mascot illustrations and olive-cream editorial chrome. |

---

## 2. UI UX Pro Max Research Findings

Using `.agents/skills/ui-ux-pro-max/scripts/search.py`:

- **Color (`--domain color "saas analytics trust blue"`):**
  - Identified the **SaaS (General)** Trust Blue palette (`#2563EB` primary, `#FFFFFF` cards, `#F8FAFC` / `#FAFAFB` background, `#1E293B` / `#111827` foreground, `#64748B` muted, `#E2E8F0` / `#E5E7EB` borders, `#DC2626` destructive).
  - *Decision:* Rejected the generic `--design-system` rose/pink default (`#E11D48`) in favor of **Trust Blue (`#2563EB`)** paired with neutral slate grays—matching Nivaro's professional, trustworthy positioning.
- **Typography (`--domain typography "modern professional saas"`):**
  - Evaluated `Plus Jakarta Sans` (friendly modern SaaS) and `Fira Sans` / `Fira Code` (technical analytics).
  - *Decision:* Standardized on **`Inter`** (UI, headings, tabular numerals `tnum`) + **`Geist Mono` / `JetBrains Mono`** (social handles, audit IDs, webhook/API tokens, timestamps).
- **Charts (`--domain chart "analytics dashboard"`):**
  - Confirmed WCAG AAA practices for compact KPIs and dashboards: always display numerical values as visible text (not hover-only), pair color with text/icon labels, and avoid overloaded gauges.
- **UX Guidelines (`--domain ux "accessibility table loading empty"`):**
  - Enforced `overflow-x-auto` / responsive table handling on mobile, actionable empty states (never blank white space), and skeleton/lazy loading for below-the-fold or async data.

---

## 3. Synthesis & Visual Guardrails for Nivaro

1. **Light-First Neutrality:** `#FAFAFB` shell canvas + `#FFFFFF` elevated cards + `1px solid #E5E7EB` hairlines.
2. **Restrained Blue Accent:** `#2563EB` exclusively for primary CTAs, active nav states, focus rings, and primary chart series.
3. **Provenance Clarity (AI vs. Fact):** Deterministic audit metrics (engagement rate, reach, follower delta, score) use crisp tabular numerals; AI-generated recommendations live in dedicated insight cards with clear semantic tags.
4. **Strict Anti-Patterns:** Zero AI purple gradients, zero heavy glassmorphism, zero neon glows, max 4 KPI cards per top row, and `120ms–260ms` `prefers-reduced-motion`-respecting transitions.
