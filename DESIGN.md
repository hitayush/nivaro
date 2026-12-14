# DESIGN.md — Nivaro Design System

> **Product:** Nivaro — AI-Powered Social Media Marketing Intelligence Platform  
> **Version:** 2.0.0 (Permanent Brand Identity Update)  
> **Brand Direction:** **Orange (`#FF6B35`) + Off-White (`#F7F6F2`) + Deep Black (`#171717`)**  
> **Style Foundation:** Swiss Modernism 2.0 — editorial, bold, minimal, high-contrast, light-first canvas with a Deep Black authenticated dashboard sidebar  
> **Research Basis:** See [docs/research/design-research.md](./docs/research/design-research.md)

---

## 1. Brand Identity

- **Positioning:** Nivaro is an AI-powered social media marketing intelligence, audit, and automation platform for businesses, agencies, and marketing teams.
- **Personality:** Premium, bold, minimal, editorial, modern, professional, and distinctive. It rejects generic "blue SaaS" and "purple AI" clichés in favor of warm architectural paper (`#F7F6F2`), crisp ink (`#171717`), pure white data cards (`#FFFFFF`), and a single decisive signal orange (`#FF6B35`).
- **Core Design Rules:**
  1. Use **Off-White (`#F7F6F2`)** as the primary page background across marketing, auth, onboarding, dashboard, audit reports, and settings.
  2. Use **Deep Black (`#171717`)** for primary typography and high-authority surfaces.
  3. Use **Primary Orange (`#FF6B35`)** for primary CTAs and important highlights—sparingly.
  4. Use **Pure White (`#FFFFFF`)** for cards and elevated surfaces.
  5. Use a **Deep Black (`#171717`) sidebar with white navigation** for the authenticated dashboard, reserving orange (`#FF6B35`) strictly for active states and primary indicators.
  6. Use subtle `1px` borders (`#E8E6E1`) instead of excessive shadows.
  7. Maintain strict WCAG contrast and editorial spacing discipline.
  8. Keep verified deterministic metrics visually distinct from AI-generated recommendations.
- **Strict Anti-Patterns (Never Use):**
  - No purple gradients or "AI sparkle" clichés.
  - No blue primary accents.
  - No unnecessary gradients anywhere in the UI.
  - No excessive glassmorphism (`backdrop-filter` blur over dense UI).
  - No neon effects or glowing box-shadows.
  - No visually overloaded dashboards (cap top KPI rows at 4 cards; 1 primary chart per card).

---

## 2. Color Palette & Design Tokens

### 2.1 Core Brand & Surface Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--brand-orange` | `#FF6B35` | Primary CTAs, active indicators, primary highlighted chart series |
| `--brand-orange-hover` | `#E85A26` | Primary CTA hover state |
| `--brand-orange-active` | `#D14B1A` | Primary CTA pressed state |
| `--brand-orange-text` | `#C2410C` | Accessible orange text/links on light (`#FFFFFF` / `#F7F6F2`) surfaces (WCAG AA ≥ 4.5:1) |
| `--brand-orange-subtle` | `#FFF1EB` | Subtle highlight tint, AI recommendation accent wash |
| `--brand-orange-border` | `#FFD4C2` | Subtle border for orange-tinted callouts |
| `--brand-black` | `#171717` | Primary typography, authenticated dashboard sidebar, secondary dark CTAs |
| `--brand-black-elevated` | `#242424` | Sidebar hover fills and recessed dark-rail controls |
| `--brand-black-border` | `#2E2E2E` | Subtle dividers inside the Deep Black dashboard sidebar |
| `--bg-canvas` | `#F7F6F2` | Primary page background (Off-White) |
| `--bg-surface` | `#FFFFFF` | Cards, tables, modals, popovers, top utility bar (Pure White) |
| `--bg-subtle` | `#EFECE6` | Recessed tracks, table headers, subtle neutral hover fills |
| `--bg-muted` | `#E8E6E1` | Soft Gray — dividers, skeleton base, pressed neutral surfaces |
| `--bg-overlay` | `rgba(23, 23, 23, 0.45)` | Modal and drawer backdrop scrim |

### 2.2 Text & Ink Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--text-primary` | `#171717` | Headings, KPI figures, primary labels on light surfaces |
| `--text-secondary` | `#4A4A4A` | Body copy, descriptions, table cells |
| `--text-muted` | `#777777` | Muted Gray — captions, chart axis labels, timestamps, placeholders |
| `--text-disabled` | `#A3A19C` | Disabled labels and inactive placeholders |
| `--text-on-dark` | `#FFFFFF` | Primary navigation text & icons on Deep Black (`#171717`) sidebar |
| `--text-on-dark-muted` | `#A3A3A3` | Secondary metadata & inactive icons on Deep Black sidebar |
| `--text-on-orange` | `#FFFFFF` | Bold button text (`14px+` semibold) on `#FF6B35` (or `#171717` for high-contrast compact tags) |

### 2.3 Borders & Hairlines

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--border-subtle` | `#E8E6E1` | Soft Gray — default `1px` card, table row, and layout borders |
| `--border-strong` | `#D4D1CA` | Form input borders, interactive card hover borders |
| `--border-focus` | `#171717` | Crisp keyboard focus outline (paired with `0 0 0 3px rgba(255, 107, 53, 0.25)` halo) |

### 2.4 Semantic Status Tokens

| Status | Foreground | Background | Border | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Success (Positive)** | `#23865B` | `#EDF8F2` | `#BCE3D0` | Positive performance delta, healthy score, active connection |
| **Warning** | `#9A6B12` | `#FDF6E7` | `#F3DCAB` | Needs optimization, caution (`#D99A24` icon/accent) |
| **Danger (Negative)** | `#C93B3B` | `#FDF2F2` | `#F6C8C8` | Negative performance delta, failed audit, destructive actions |
| **Neutral / Info** | `#171717` | `#F7F6F2` | `#E8E6E1` | Neutral system notice, verified data badge |

### 2.5 Elevation & Shadows

Borders (`1px solid #E8E6E1`) do the primary structural work; shadows stay minimal:
- `--shadow-none`: `none` (default cards & tables)
- `--shadow-xs`: `0 1px 2px 0 rgba(23, 23, 23, 0.04)` (inputs, secondary buttons)
- `--shadow-sm`: `0 2px 6px -1px rgba(23, 23, 23, 0.06)` (interactive card hover)
- `--shadow-md`: `0 8px 20px -4px rgba(23, 23, 23, 0.10)` (dropdowns, popovers, chart tooltips)
- `--shadow-lg`: `0 16px 36px -8px rgba(23, 23, 23, 0.16)` (modals, drawers)

---

## 3. Typography System

- **Primary Sans:** `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Monospace:** `"Geist Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`

| Role | Size | Weight | Line Height | Tracking | Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `44px` | `600` | `1.08` | `-0.035em` | Editorial marketing hero headlines |
| `display-sm` | `30px` | `600` | `1.16` | `-0.025em` | Section & onboarding headlines |
| `heading-lg` | `22px` | `600` | `1.26` | `-0.02em` | Dashboard page titles |
| `heading-md` | `18px` | `600` | `1.34` | `-0.015em` | Card group & drawer headers |
| `heading-sm` | `15px` | `600` | `1.40` | `-0.01em` | Card & form section titles |
| `kpi-value` | `28px` | `600` | `1.15` | `-0.02em` | `font-variant-numeric: tabular-nums` (`tnum`) |
| `body-md` | `14px` | `400` | `1.55` | `0em` | Default UI & prose copy |
| `body-sm` | `13px` | `400` | `1.50` | `0em` | Secondary copy, table cells |
| `label` | `13px` | `500` | `1.40` | `0em` | Form labels, buttons, nav items |
| `caption` | `12px` | `400` | `1.40` | `0.01em` | Helper text, chart axes (`#777777`) |
| `eyebrow` | `11px` | `600` | `1.30` | `0.08em` | Uppercase editorial section & table labels |
| `mono` | `12px` | `400` | `1.50` | `0em` | `@handles`, IDs, timestamps |

---

## 4. Spacing Scale & Border Radius

4px base grid: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`, `64px`.

- `--radius-xs`: `4px` (checkboxes, shortcut keys)
- `--radius-sm`: `6px` (buttons, inputs, nav items)
- `--radius-md`: `8px` (alerts, tooltips, popovers, large CTAs)
- `--radius-lg`: `12px` (cards, modals, onboarding frames)
- `--radius-full`: `9999px` (status pills, avatars)

---

## 5. Grid & Layout Rules

- **Authenticated Dashboard Shell:**
  - **Left Sidebar (`240px`):** **Deep Black (`#171717`)** background, white (`#FFFFFF`) navigation text, `#2E2E2E` hairline dividers, `#242424` hover fill, and **Primary Orange (`#FF6B35`)** active indicator bar / active icon highlight.
  - **Top Utility Bar (`56px`):** Sticky **Pure White (`#FFFFFF`)** surface with `1px solid #E8E6E1` bottom border.
  - **Main Workspace:** **Off-White (`#F7F6F2`)** canvas, `1280px` max centered content container, 12-column CSS Grid with `24px` gutters.
- **Marketing & Onboarding:**
  - Off-White (`#F7F6F2`) primary canvas; `1120px` max marketing container; `520px–640px` centered Pure White (`#FFFFFF`) card for auth and onboarding flows.

---

## 6. Navigation System

- **Dashboard Sidebar (Deep Black `#171717`):**
  - Default item: `#D4D4D4` text, `#A3A3A3` icon (`1.75px` stroke Lucide), `36px` height.
  - Hover item: `#242424` background, `#FFFFFF` text.
  - **Active item:** `#242424` background, `#FFFFFF` medium text, and a crisp `3px` **Primary Orange (`#FF6B35`)** left accent bar + `#FF6B35` icon.
- **Page / Card Tabs:** `2px solid #FF6B35` bottom underline or `#EFECE6` segmented track with `#FFFFFF` active pill.
- **Breadcrumbs:** `13px`, `#777777` ancestors, `#171717` current page.

---

## 7. Button Styles

- **Heights:** `sm` = `32px`, `md` = `36px` (default), `lg` = `42px` (marketing/onboarding).
- **Variants:**
  - **Primary (Orange):** `#FF6B35` fill, `#FFFFFF` semibold text (`14px`), hover `#E85A26`, active `#D14B1A`. **Max 1 primary orange CTA per visible section.**
  - **Secondary (Black Editorial / White):** `#FFFFFF` fill with `1px solid #D4D1CA` border and `#171717` text (hover `#EFECE6`), OR `#171717` solid fill with `#FFFFFF` text for high-contrast secondary actions on Off-White marketing bands.
  - **Ghost:** Transparent fill, `#4A4A4A` text, hover `#EFECE6` + `#171717`.
  - **Destructive:** `#C93B3B` fill + `#FFFFFF` text.
  - **Disabled:** `opacity: 0.45`, `cursor: not-allowed`.

---

## 8. Cards & Containers

- **Standard Card:** Pure White (`#FFFFFF`), `1px solid #E8E6E1`, `--radius-lg` (`12px`), `20px–24px` padding, no heavy drop shadow.
- **KPI Metric Card:** Muted label (`#777777`, `13px`), Deep Black `tabular-nums` value (`28px`, `600`), and semantic delta pill (`#23865B` green for positive, `#C93B3B` red for negative).
- **AI Recommendation Card:** Pure White (`#FFFFFF`), `1px solid #E8E6E1`, left `3px` **Primary Orange (`#FF6B35`)** bar, explicit `"AI Recommendation"` badge (`#FFF1EB` / `#C2410C`), evidence metric chips, and single action CTA.

---

## 9. Forms & Inputs

- **Height:** `36px` (dashboard), `40px` (auth/onboarding).
- **Surface:** `#FFFFFF`, `1px solid #D4D1CA`, `--radius-sm` (`6px`), `#171717` text, `#777777` placeholder.
- **Focus:** `border-color: #171717`, `box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.22)`.
- **Error:** `border-color: #C93B3B`, inline `12px` `#C93B3B` message beneath input.
- Always render visible `13px` medium `#171717` labels above inputs.

---

## 10. Tables

- **Container:** `#FFFFFF`, `1px solid #E8E6E1`, `--radius-lg`, wrapped in `overflow-x-auto`.
- **Header Row:** `#F7F6F2` (Off-White), `11px` uppercase eyebrow `#777777`, `40px` height.
- **Body Rows:** `48px` min height, `1px solid #E8E6E1` bottom divider, `#FFFFFF` default, `#FAF9F6` hover.
- Left-align text/handles; right-align numeric metrics with `tabular-nums`.

---

## 11. Charts & Data Visualization

Charts use **Recharts** with strict semantic color restraint—zero gradients, zero blue accents:

| Dataset Role | Hex | Usage |
| :--- | :--- | :--- |
| **Primary Highlighted Dataset** | `#FF6B35` | Primary series (e.g., Engagement Rate, Audit Score trend) |
| **Secondary / Comparison Dataset** | `#777777` | Secondary platform, baseline, or comparison series |
| **Tertiary / Supporting Dataset** | `#B8B5AE` | Prior period dashed baseline (`4 4`) or background bars |
| **Positive Performance Only** | `#23865B` | Positive growth bars, target achieved indicators |
| **Negative Performance Only** | `#C93B3B` | Decline bars, drop-off alerts |
| **Warning / Threshold** | `#D99A24` | Caution threshold reference line |

- **Gridlines:** Horizontal only, `1px solid #E8E6E1`.
- **Area Fills:** Flat ultra-subtle wash (`rgba(255, 107, 53, 0.06)`) or clean line-only—never heavy multi-stop gradients.
- **Tooltips:** `#FFFFFF` surface, `1px solid #E8E6E1`, `--shadow-md`, `tabular-nums` values.

---

## 12. Status Indicators

- **Badges & Pills:** `2px 8px` padding, `--radius-full`, `12px` medium text using semantic tokens (`#23865B` green, `#9A6B12` amber, `#C93B3B` red, `#171717` neutral).
- Always pair color with an icon or text label so meaning never relies on color alone.

---

## 13. Empty, Loading & Error States

- **Empty States:** Centered container inside `#FFFFFF` card with `40px` `#F7F6F2` icon badge, `#171717` title, `#777777` explanation, and 1 `#FF6B35` primary CTA.
- **Loading States:** Geometry-matched `#E8E6E1` skeletons with subtle opacity pulse (disabled under `prefers-reduced-motion`).
- **Error States:** `#FDF2F2` surface with `#F6C8C8` border, `#C93B3B` human-readable message, and secondary `"Retry"` button.

---

## 14. Responsive Behavior, Accessibility & Motion

- **Breakpoints:** Wide (`≥ 1280px`), Desktop (`1024px–1279px`), Tablet (`768px–1023px`, slide-over Deep Black sidebar drawer), Mobile (`< 768px`, 1-col stack, `44×44px` min touch targets, `overflow-x-auto` tables).
- **Accessibility (WCAG 2.1 AA):**
  - `#171717` on `#F7F6F2` (`~16.6:1`) and `#FFFFFF` (`~18.1:1`) — AAA.
  - `#777777` on `#FFFFFF` (`4.48:1`) — use `#5C5C5C` (`6.7:1`) for small body copy where needed; reserve `#777777` for larger captions/labels/axes.
  - Use `#C2410C` (`5.1:1`) for orange text links on light backgrounds; reserve `#FF6B35` for bold CTA fills, active sidebar accents, and chart highlights.
- **Motion:** `120ms` / `180ms` / `260ms` with `cubic-bezier(0.16, 1, 0.3, 1)`, `MotionConfig reducedMotion="user"`, and Lenis (`lenis/react`) **only** on `app/(marketing)/`.
