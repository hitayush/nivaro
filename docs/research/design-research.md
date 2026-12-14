# Design Research — Nivaro Visual & UX System

**Date:** 2026-12-14 (Updated for Permanent Brand Identity v2.0.0)  
**Scope:** Visual & UX design research for **Nivaro** (AI-powered social media marketing intelligence platform).  
**Sources Analyzed:**
1. `VoltAgent/awesome-design-md` (`design-md/` collection)
2. **UI UX Pro Max** (`search.py` — Swiss Modernism 2.0, typography, chart, and UX guidelines)

---

## 1. Brand Pivot Rationale: Orange + Off-White + Black

To differentiate Nivaro from interchangeable "blue SaaS" dashboards and generic "purple gradient AI" tools, Nivaro permanently adopts a **bold, editorial, high-contrast visual identity**:

- **Off-White (`#F7F6F2`)** primary canvas for warm, architectural editorial calm and reduced eye fatigue during long audit reviews.
- **Deep Black (`#171717`)** for crisp primary typography and a high-authority authenticated dashboard sidebar with white navigation.
- **Pure White (`#FFFFFF`)** for cards and elevated analytical surfaces separated by **Soft Gray (`#E8E6E1`)** `1px` hairline borders.
- **Primary Orange (`#FF6B35`)** used sparingly as the single signature accent for primary CTAs, active navigation highlights, and primary chart datasets.

---

## 2. Reference & UI UX Pro Max Synthesis

| Reference / Source | Core Takeaway Adopted | What Nivaro Avoids |
| :--- | :--- | :--- |
| **UI UX Pro Max — Swiss Modernism 2.0** | Strict 12-column grid, mathematical `4px/8px` spacing, black/white/off-white dominance, **single vibrant accent only**, zero decorative clutter. | Over-sized `900` weight poster typography inside dense SaaS dashboards. |
| **Linear** (`linear.app`) | `1px` hairline border discipline, tight negative display tracking, sparing use of the single accent color. | Pure dark-mode-only workspace; lavender/blue accents. |
| **Stripe** (`stripe`) | `tabular-nums` (`tnum`) numeric alignment for every KPI and table metric; crisp responsive touch targets. | Multi-color gradient meshes; blue/indigo primary accent. |
| **Vercel** (`vercel`) | Editorial black-and-white contrast, monospace (`Geist Mono`) for technical IDs/handles, minimal elevation. | Pure sterile gray-only palette without brand warmth. |
| **Claude** (`claude`) | Warm paper-like canvas sensibility (`#F7F6F2`), readable `1.55` line-height, calm trustworthy AI presentation. | Terracotta/serif-heavy marketing chrome. |
| **Modern Analytics (`mixpanel`, `posthog`)** | Pure White data cards over soft neutral canvas, restrained semantic status indicators (`#23865B` green, `#D99A24` amber, `#C93B3B` red). | Playful mascots or prismatic violet/coral backdrops. |

---

## 3. Chart & Accessibility Guardrails
- **Charts:** Primary Orange (`#FF6B35`) for the primary highlighted dataset, Neutral Gray (`#777777` / `#B8B5AE`) for secondary datasets, Success Green (`#23865B`) **only** for positive performance, and Red (`#C93B3B`) **only** for negative performance.
- **Contrast Discipline:** `#171717` on `#F7F6F2` / `#FFFFFF` achieves WCAG AAA. For small orange text links on light surfaces, use darkened `#C2410C` (5.1:1) while keeping `#FF6B35` for CTA buttons, active sidebar indicators, and chart series.
