# Main Analytics Dashboard — Screen Specifications

**Route Group:** `app/(dashboard)/dashboard` (Native browser scroll, `240px` sidebar + `56px` sticky top bar + `1280px` max content grid)  
**Design System:** [DESIGN.md](../DESIGN.md)  
**Data Labeling Rule:** All sample figures in design mockups must carry a subtle `"Demo Data"` badge so demo values are never confused with live Meta metrics.

---

## 1. Shell & Navigation
- **Left Sidebar (`240px`):** Organization switcher at top, primary nav (`Overview`, `Audits`, `Accounts`, `Insights`, `Settings`), and Meta connection health pill at bottom.
- **Top Utility Bar (`56px`):** Breadcrumb (`Dashboard / Overview`), **Account Selector** dropdown (`@nivaro.demo · Instagram` / `Nivaro Page · Facebook`), Date Range selector (`Last 30 days` | `Last 90 days`), and primary CTA (`+ New Audit`).

## 2. Dashboard Grid Sections (Capped for Zero Clutter)
1. **Overview KPI Row (4 Cards max):**
   - `Overall Audit Score` (`84 / 100`, `tabular-nums`, semantic green delta `+6 pts`)
   - `Engagement Rate` (`4.28%`, `+0.41%`)
   - `Total Views` (`142,800`, `+18.2%`)
   - `Posting Cadence` (`4.5 / wk`, `Target: 5/wk`)
2. **Primary Analytics Split (8 cols + 4 cols):**
   - **Engagement & Reach Trends (Recharts Area/Line):** `#2563EB` primary series + `#0D9488` comparison series, horizontal `#E5E7EB` gridlines, `0.08` max fill opacity, `tnum` tooltip.
   - **Audience Growth Summary:** Clean bar/delta breakdown of net follower growth and profile views.
3. **Content Performance & Recent Audits (7 cols + 5 cols):**
   - **Content Performance Table:** `overflow-x-auto`, post thumbnail + caption snippet, format pill (`Reel`, `Carousel`, `Static`), right-aligned `tnum` Views, Reach, Likes, Saves, and Engagement Rate.
   - **Recent Audits Card:** Chronological list of past `Audit` runs with date, score pill, status (`Completed` / `No AI`), and `View report →` link.
4. **AI Insights Panel & Quick Actions:**
   - **AI Insights (Distinct Provenance):** 3 prioritized cards with left `3px` `#2563EB` accent bar, explicit `"AI Recommendation"` badge, linked metric key pill (e.g., `engagement_rate`), and concise action step.
   - **Quick Actions Bar:** `Run New Audit`, `Switch Account`, `Reconnect Meta` (shown only if `REAUTH_REQUIRED`).

## 3. Required States
- **Empty State:** No connected account or zero audits → centered card with `Connect Meta Account` or `Run Your First Audit` CTA.
- **Loading State:** Skeleton cards/chart boxes matching exact layout geometry.
- **Error / Reauth State:** Non-blocking top banner if Meta token is `REAUTH_REQUIRED` (`error 190`).
