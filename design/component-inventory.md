# Component Inventory — Nivaro

**Design System Authority:** [DESIGN.md](../DESIGN.md)  
**UI Primitives:** `shadcn/ui` (Radix UI + Tailwind CSS) + **Recharts** + **Lucide React** icons (`1.75px` stroke)

---

## 1. Layout & Navigation Primitives
- `AppShell` — `240px` **Deep Black (`#171717`)** sidebar with white nav + `#FF6B35` active bar, `56px` sticky Pure White (`#FFFFFF`) top bar, and `1280px` Off-White (`#F7F6F2`) workspace.
- `MarketingHeader` / `MarketingFooter` — `64px` sticky marketing nav + 4-column footer.
- `OrgSwitcher` — `shadcn/ui` `Popover` + `Command` dropdown for switching `Organization`.
- `AccountSelector` — `shadcn/ui` `Select` for switching active Facebook Page / IG Professional account.
- `SettingsSidebar` — Vertical settings sub-navigation.

## 2. Data Display & Audit Provenance Components
- `KpiMetricCard` — Label (`13px`), `tnum` value (`28px`), semantic `DeltaBadge`, optional micro-sparkline.
- `AuditScoreCard` — `0–100` composite score + 4 weighted pillar progress bars.
- `MetricAvailabilityBadge` — Distinguishes `Verified` (neutral/green), `Unavailable` (muted gray tooltip explaining Meta limit—never `0`), and `Estimated`.
- `AiRecommendationCard` — Pure White (`#FFFFFF`) card with left `3px` `#FF6B35` bar, `"AI Recommendation"` badge (`#FFF1EB` / `#C2410C`), `PriorityBadge` (`High`/`Medium`/`Low`), `evidenceMetricKeys` chips, action checklist.
- `DataTable` — `@tanstack/react-table` + `shadcn/ui` `Table` inside `overflow-x-auto`, `40px` `#F7F6F2` header, `48px` rows, `1px solid #E8E6E1` dividers, right-aligned `tnum` numerics.

## 3. Charts (Recharts)
- `TrendAreaChart` — `#FF6B35` primary highlighted series + `#777777` secondary series, horizontal `#E8E6E1` gridlines, flat subtle wash (zero gradients), custom `ChartTooltip`.
- `FormatComparisonBarChart` — `#FF6B35` highlighted bars + `#777777` neutral comparison bars (`#23865B` positive / `#C93B3B` negative deltas only).
- `CadenceChart` — Weekly posting frequency bar chart with target reference line.

## 4. Forms, Overlays & Feedback States
- `FormField` — `13px` visible label + `36px`/`40px` `Input` + inline `12px` Zod error message.
- `StepperProgress` — 10-step onboarding progress bar + `Step X of 10` label.
- `AuditPipelineStepper` — Live 4-stage processing tracker (`COLLECTING` → `SCORING` → `ANALYZING` → `COMPLETED`).
- `EmptyStateCard` — `40px` icon badge + title + description + single primary CTA.
- `SkeletonCard` / `SkeletonChart` / `SkeletonTable` — Geometry-matched `--bg-muted` loaders.
- `ErrorBanner` — `#FEF2F2` / `#FECACA` inline alert with `"Retry"` / `"Reconnect Meta"` action.
