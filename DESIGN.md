# DESIGN.md — Nivaro Design System

> **Product:** Nivaro — AI-Powered Social Media Marketing Intelligence Platform  
> **Version:** 1.0.0  
> **Theme Polarity:** Light-first (neutral canvases, crisp elevated cards, restrained cobalt blue accent)  
> **Research Basis:** See [docs/research/design-research.md](./docs/research/design-research.md)

---

## 1. Brand Identity

- **Positioning:** Nivaro is an AI-powered social media marketing intelligence, audit, and automation platform for businesses, agencies, and marketing teams.
- **Personality:** Analytical, calm, transparent, and trustworthy. It communicates like a senior marketing strategist paired with a precision instrument.
- **Visual Principles:**
  - **Light-first clarity:** High-legibility neutral canvases (`#FAFAFB`) and pure white surfaces (`#FFFFFF`) built for sustained analytical reading.
  - **Restrained accent:** A single cobalt blue (`#2563EB`) anchors primary actions, active navigation, focus rings, and primary data series.
  - **Fact vs. AI provenance:** Deterministic metrics (audit scores, engagement rates, reach deltas) are visually distinct from AI-generated recommendations.
- **Strict Anti-Patterns (Never Use):**
  - Generic AI purple/violet gradients or sparkle motifs.
  - Excessive glassmorphism (`backdrop-filter` blur over dense UI).
  - Unnecessary glowing effects or neon shadows.
  - Overloaded dashboards (cap top KPI rows at 4 cards; 1 primary chart per card).
  - Random, bouncy, or decorative animations.

---

## 2. Color Palette & Design Tokens

### 2.1 Surfaces & Backgrounds

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAFAFB` | Primary application shell & page canvas |
| `--bg-surface` | `#FFFFFF` | Cards, tables, modals, dropdowns, top bar |
| `--bg-subtle` | `#F4F5F7` | Table headers, hover fills, recessed tracks, code chips |
| `--bg-muted` | `#ECEEF2` | Pressed neutral controls, skeleton base |
| `--bg-overlay` | `rgba(17, 24, 39, 0.40)` | Modal and drawer backdrop scrim |

### 2.2 Text & Ink

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--text-primary` | `#111827` | Page titles, KPI figures, primary labels |
| `--text-secondary` | `#4B5563` | Body copy, descriptions, table cells |
| `--text-muted` | `#6B7280` | Captions, axis labels, timestamps, placeholders |
| `--text-disabled` | `#9CA3AF` | Disabled controls and inactive labels |
| `--text-on-accent` | `#FFFFFF` | Text and icons on primary/danger fills |

### 2.3 Borders & Hairlines

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--border-subtle` | `#E5E7EB` | Default card, table row, and layout dividers (`1px`) |
| `--border-strong` | `#D1D5DB` | Form input borders, interactive card hover borders |
| `--border-focus` | `#2563EB` | Active focus border paired with `0 0 0 3px #DBEAFE` |

### 2.4 Brand Accent (Restrained Blue)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--accent-primary` | `#2563EB` | Primary buttons, active nav icon/text, primary chart line |
| `--accent-hover` | `#1D4ED8` | Primary button and link hover state |
| `--accent-active` | `#1E40AF` | Primary button pressed state |
| `--accent-subtle` | `#EFF6FF` | Active sidebar pill, selected row tint, AI info banner |
| `--accent-border` | `#BFDBFE` | Selected card border, info banner border |

### 2.5 Semantic Status Tokens

| Status | Foreground | Background | Border |
| :--- | :--- | :--- | :--- |
| **Success** | `#15803D` | `#F0FDF4` | `#BBF7D0` |
| **Warning** | `#B45309` | `#FFFBEB` | `#FDE68A` |
| **Danger** | `#B91C1C` | `#FEF2F2` | `#FECACA` |
| **Info** | `#1D4ED8` | `#EFF6FF` | `#BFDBFE` |

### 2.6 Elevation & Shadows

- `--shadow-none`: `none` (default cards with `1px solid --border-subtle`)
- `--shadow-xs`: `0 1px 2px 0 rgba(17, 24, 39, 0.04)` (buttons, inputs)
- `--shadow-sm`: `0 1px 3px 0 rgba(17, 24, 39, 0.06), 0 1px 2px -1px rgba(17, 24, 39, 0.04)` (interactive card hover)
- `--shadow-md`: `0 4px 12px -2px rgba(17, 24, 39, 0.08), 0 2px 4px -2px rgba(17, 24, 39, 0.04)` (popovers, tooltips)
- `--shadow-lg`: `0 12px 28px -4px rgba(17, 24, 39, 0.12), 0 4px 8px -2px rgba(17, 24, 39, 0.06)` (modals, drawers)

---

## 3. Typography System

### 3.1 Font Stack
- **Primary Sans:** `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Monospace:** `"Geist Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`

### 3.2 Type Scale

| Role | Size | Weight | Line Height | Tracking | Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `40px` | `600` | `1.12` | `-0.03em` | Marketing hero headlines |
| `display-sm` | `30px` | `600` | `1.18` | `-0.025em` | Marketing section & onboarding titles |
| `heading-lg` | `22px` | `600` | `1.28` | `-0.02em` | Dashboard page titles |
| `heading-md` | `18px` | `600` | `1.35` | `-0.015em` | Section & drawer titles |
| `heading-sm` | `15px` | `600` | `1.40` | `-0.01em` | Card & form group titles |
| `kpi-value` | `28px` | `600` | `1.15` | `-0.02em` | `font-variant-numeric: tabular-nums` |
| `body-md` | `14px` | `400` | `1.55` | `0em` | Default UI & prose copy |
| `body-sm` | `13px` | `400` | `1.50` | `0em` | Secondary copy, table cells |
| `label` | `13px` | `500` | `1.40` | `0em` | Form labels, buttons, nav items |
| `caption` | `12px` | `400` | `1.40` | `0.01em` | Helper text, chart axes |
| `eyebrow` | `11px` | `600` | `1.30` | `0.06em` | Uppercase table/section labels |
| `mono` | `12px` | `400` | `1.50` | `0em` | `@handles`, IDs, API/audit timestamps |

- **Cap font weight at `600`** (`semibold`). Avoid `700/800` heavy blocks.
- Apply `font-feature-settings: "tnum" 1` on all KPI cards, audit scores, percentages, and table numeric columns.

---

## 4. Spacing Scale

Built on a **4px base unit**:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` | Icon-to-text micro gap, badge vertical padding |
| `--space-2` | `8px` | Compact control gaps, inline action spacing |
| `--space-3` | `12px` | Input horizontal padding, tight list spacing |
| `--space-4` | `16px` | Standard card internal gap, grid gutter (mobile/tablet) |
| `--space-5` | `20px` | Compact dashboard card padding, form field spacing |
| `--space-6` | `24px` | Standard card padding, desktop grid gutter |
| `--space-8` | `32px` | Page section separation |
| `--space-12` | `48px` | Onboarding & marketing band spacing |
| `--space-16` | `64px` | Marketing section vertical rhythm |

### Border Radius Tokens
- `--radius-xs`: `4px` (checkboxes, keyboard hints)
- `--radius-sm`: `6px` (buttons, inputs, nav pills, table badges)
- `--radius-md`: `8px` (alerts, tooltips, popovers)
- `--radius-lg`: `12px` (cards, modals, onboarding containers)
- `--radius-full`: `9999px` (status pills, avatars, toggles)

---

## 5. Grid & Layout Rules

- **Dashboard Shell:**
  - **Sidebar:** `240px` fixed width (`64px` collapsed rail), `--bg-surface` with `1px solid --border-subtle` right border.
  - **Top Bar:** `56px` sticky header, `--bg-surface` with `1px solid --border-subtle` bottom border. Holds breadcrumbs/title, global search (`Cmd/Ctrl + K`), date-range filter, and primary action.
  - **Content Container:** Max width `1280px` centered in fluid main pane; `24px 32px` desktop padding; **12-column CSS Grid** with `24px` gutters.
- **Marketing & Onboarding:**
  - Marketing container max width `1120px`; auth/onboarding centered card `520px–640px`.

---

## 6. Navigation System

- **Sidebar Links:** `36px` height, `8px 10px` padding, `--radius-sm`, `16px` Lucide stroke icon (`1.75px` stroke) + `14px` label.
  - **Active:** `--accent-subtle` (`#EFF6FF`) fill, `--accent-primary` (`#2563EB`) text & icon, weight `500`.
  - **Hover:** `--bg-subtle` fill, `--text-primary` text.
- **Page / Card Tabs:** `2px solid --accent-primary` bottom underline (page-level) or segmented control (`--bg-subtle` track, `--bg-surface` active pill with `--shadow-xs`).
- **Breadcrumbs:** `13px`, `--text-muted` ancestors, `--text-primary` current page, `/` separator.

---

## 7. Button Styles

- **Heights:** `sm` = `32px`, `md` = `36px` (default), `lg` = `42px` (marketing/onboarding).
- **Radius:** `--radius-sm` (`6px`) in app UI; `--radius-md` (`8px`) for large marketing CTAs.
- **Variants:**
  - **Primary:** `--accent-primary` fill, `--text-on-accent` text, hover `--accent-hover`, active `--accent-active`. Max **1 primary CTA per visible section**.
  - **Secondary:** `--bg-surface` fill, `1px solid --border-strong`, `--text-primary`, `--shadow-xs`, hover `--bg-subtle`.
  - **Ghost:** Transparent fill, `--text-secondary`, hover `--bg-subtle` + `--text-primary`.
  - **Destructive:** `#DC2626` fill + `#FFFFFF` text (final confirmation) or `#FEF2F2` fill + `#B91C1C` text (inline trigger).
  - **Disabled:** `opacity: 0.5`, `cursor: not-allowed`.

---

## 8. Cards & Containers

- **Standard Card:** `--bg-surface`, `1px solid --border-subtle`, `--radius-lg` (`12px`), `20px–24px` padding.
- **KPI Metric Card:** Muted label (`13px`), large `tabular-nums` value (`28px`, `600`), semantic delta pill (`+12.4%`), and optional single sparkline.
- **AI Recommendation Card:** Left `3px` semantic accent bar (`--accent-primary` or warning/success) + concise title + rationale + single action CTA, clearly labeled as **AI Recommendation**.
- **Interactive Card:** Transitions `border-color` to `--border-strong` and applies `--shadow-sm` on hover (`150ms`).

---

## 9. Forms & Inputs

- **Height:** `36px` (dashboard), `40px` (auth/onboarding).
- **Styling:** `--bg-surface`, `1px solid --border-strong`, `--radius-sm` (`6px`), `0 12px` padding, `14px` text.
- **States:**
  - **Focus:** `border-color: --accent-primary`, `box-shadow: 0 0 0 3px #DBEAFE`.
  - **Error:** `border-color: #DC2626`, inline `12px` error message below field.
  - **Disabled:** `--bg-subtle` fill, `--text-disabled` text.
- **Labeling:** Always render visible `13px` medium labels above inputs—never placeholder-only forms.

---

## 10. Tables

- **Container:** `--bg-surface`, `1px solid --border-subtle`, `--radius-lg`, wrapped in `overflow-x-auto` for narrow viewports.
- **Header Row:** `--bg-subtle` (`#F4F5F7`), `11px` uppercase `eyebrow` or `12px` medium `--text-muted`, `40px` height.
- **Body Rows:** `48px` min height, `1px solid --border-subtle` bottom divider, `--bg-surface` default, `#F9FAFB` hover.
- **Alignment:** Left-align text/handles; right-align numeric metrics with `tabular-nums` (`tnum`). Keep actions in a fixed rightmost column.

---

## 11. Charts & Data Visualization

- **Library:** Recharts, styled strictly via design tokens.
- **Colorblind-Safe Palette:**
  1. Primary Series: `#2563EB` (Cobalt Blue)
  2. Comparison Series: `#0D9488` (Teal)
  3. Threshold / Secondary: `#D97706` (Amber)
  4. Prior Period Baseline: `#64748B` (Slate, dashed `4 4`)
  5. Additional Series: `#0284C7` (Sky Blue)
- **Formatting:**
  - Horizontal gridlines only (`1px` `#E5E7EB` or `#F3F4F6`); omit heavy axis lines.
  - Area fills capped at `0.08` opacity fading to `0.00`.
  - Tooltips use `--bg-surface`, `1px solid --border-subtle`, `--shadow-md`, `--radius-md`, and `tnum` values.
  - Never rely on hover alone for critical KPI numbers—display primary figures in card headers.

---

## 12. Status Indicators

- **Badges & Pills:** `2px 8px` padding, `--radius-full`, `12px` medium text using semantic foreground/background/border tokens (never solid neon fills).
- **Pairing Rule:** Always pair status color with text or an icon (`CheckCircle`, `AlertTriangle`, `XCircle`, `Info`) so status is never conveyed by color alone.

---

## 13. Empty States

- Never render blank white space when data is absent.
- **Structure:** Centered container inside card/page with `40px` muted icon badge (`--bg-subtle`), `15px` semibold title, `13px` secondary explanation, and **1 clear primary CTA** (e.g., *"Connect Meta Account to run your first audit"*).

---

## 14. Loading States

- **Skeletons:** Match the exact geometry of the target KPI card, chart container, or table rows using `--bg-muted` (`#ECEEF2`) with a subtle `1.5s` shimmer (`opacity` pulse, disabled under `prefers-reduced-motion`).
- **Inline Actions:** Button spinners (`14px`) replace or precede icon while preserving button width to prevent layout shift.

---

## 15. Error States

- **Field Errors:** Inline `12px` `#B91C1C` message directly beneath the invalid input.
- **Section / API Errors:** `--bg-surface` or `#FEF2F2` banner with `#FECACA` border, clear human-readable cause (no raw stack traces), and a **"Retry"** secondary button.
- **Full-Page Errors:** Calm centered state with error code reference and safe navigation back to Dashboard.

---

## 16. Responsive Behavior

| Breakpoint | Width | Behavior |
| :--- | :--- | :--- |
| **Wide** | `≥ 1280px` | `240px` sidebar + `1280px` max content + 4-col KPI grid |
| **Desktop** | `1024px–1279px` | `220px` sidebar + 2×2 or 4-col KPI grid + 2-col charts |
| **Tablet** | `768px–1023px` | Slide-over sidebar drawer + 2-col KPI grid + stacked charts |
| **Mobile** | `< 768px` | Top bar hamburger + 1-col stack + `44×44px` min touch targets + `overflow-x-auto` tables |

---

## 17. Accessibility

- **Contrast:** Minimum `4.5:1` for body text and `3:1` for large text, borders, and UI icons (WCAG 2.1 AA).
- **Focus States:** Visible `:focus-visible` ring (`0 0 0 3px #DBEAFE` + `1px solid #2563EB`) on every interactive element.
- **Keyboard & Semantics:** Full `Tab` / `Shift+Tab` / `Enter` / `Escape` support, `aria-label` on icon-only buttons, semantic landmarks (`<nav>`, `<main>`, `<header>`), and proper `<label>` associations.

---

## 18. Animation & Interaction Principles

- **Durations:** `--duration-fast: 120ms` (hover/press/tooltip), `--duration-normal: 180ms` (tabs/dropdowns/cards), `--duration-slow: 260ms` (modals/drawers/onboarding steps).
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` for entrances/state shifts; `ease-out` for exits.
- **Scope:**
  - **Framer Motion** for purposeful UI transitions across app & marketing.
  - **Lenis (`lenis/react`)** **only** on marketing routes (`app/(marketing)/`), synced with Framer Motion (`autoRaf: false` + `frame.update`). Native scrolling remains untouched on all dashboard and auth routes.
- **Reduced Motion:** Honor `@media (prefers-reduced-motion: reduce)` by disabling transforms/smooth-scroll and falling back to instant or `100ms` opacity fades.
