# Component Inventory — Nivaro

**Design System Authority:** [DESIGN.md](../DESIGN.md)  
**UI Primitives:** `shadcn/ui` (Radix UI + Tailwind CSS) + **Recharts** + **Lucide React** icons (`1.75px` stroke)

---

## 1. Layout & Navigation Primitives
- `AppShell` — `240px` collapsible sidebar + `56px` sticky top bar + `1280px` fluid workspace.
- `MarketingHeader` / `MarketingFooter` — `64px` sticky marketing nav + 4-column footer.
- `OrgSwitcher` — `shadcn/ui` `Popover` + `Command` dropdown for switching `Organization`.
- `AccountSelector` — `shadcn/ui` `Select` for switching active Facebook Page / IG Professional account.
- `SettingsSidebar` — Vertical settings sub-navigation.

## 2. Data Display & Audit Provenance Components
- `KpiMetricCard` — Label (`13px`), `tnum` value (`28px`), semantic `DeltaBadge`, optional micro-sparkline.
- `AuditScoreCard` — `0–100` composite score + 4 weighted pillar progress bars.
- `MetricAvailabilityBadge` — Distinguishes `Verified` (neutral/green), `Unavailable` (muted gray tooltip explaining Meta limit—never `0`), and `Estimated`.
- `AiRecommendationCard` — Left `3px` `#2563EB` bar, `"AI Recommendation"` badge, `PriorityBadge` (`High`/`Medium`/`Low`), `evidenceMetricKeys` chips, action checklist.
- `DataTable` — `@tanstack/react-table` + `shadcn/ui` `Table` inside `overflow-x-auto`, `40px` `#F4F5F7` header, `48px` rows, right-aligned `tnum` numerics.

## 3. Charts (Recharts)
- `TrendAreaChart` — `#2563EB` primary + `#0D9488` comparison, horizontal `#E5E7EB` gridlines, `0.08` max fill opacity, custom `ChartTooltip`.
- `FormatComparisonBarChart` — Vertical/horizontal bars comparing Reels, Carousels, and Static posts.
- `CadenceChart` — Weekly posting frequency bar chart with target reference line.

## 4. Forms, Overlays & Feedback States
- `FormField` — `13px` visible label + `36px`/`40px` `Input` + inline `12px` Zod error message.
- `StepperProgress` — 10-step onboarding progress bar + `Step X of 10` label.
- `AuditPipelineStepper` — Live 4-stage processing tracker (`COLLECTING` → `SCORING` → `ANALYZING` → `COMPLETED`).
- `EmptyStateCard` — `40px` icon badge + title + description + single primary CTA.
- `SkeletonCard` / `SkeletonChart` / `SkeletonTable` — Geometry-matched `--bg-muted` loaders.
- `ErrorBanner` — `#FEF2F2` / `#FECACA` inline alert with `"Retry"` / `"Reconnect Meta"` action.
