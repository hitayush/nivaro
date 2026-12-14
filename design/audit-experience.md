# Audit Experience — Screen Specifications

**Route Group:** `app/(dashboard)/audits/*` (Native browser scroll, Off-White `#F7F6F2` canvas, Pure White `#FFFFFF` cards, Deep Black `#171717` sidebar)  
**Design System:** [DESIGN.md](../DESIGN.md) (v2.0.0 — Orange + Off-White + Black; `#FF6B35` primary highlights, `#777777` secondary charts, `#23865B` positive only, `#C93B3B` negative only)  
**Provenance Rule:** Every screen must clearly distinguish **Verified Metrics** (from Meta Graph API + deterministic engine), **Unavailable Metrics** (`"Unavailable — Meta <100 followers/likes or >24h story limit"` — **never shown as `0`**), **Estimated Values** (explicitly badged if ever used), and **AI-Generated Recommendations** (Claude output).

---

## 1. Create New Audit & Account Selection (`/audits/new`)
- **Account Selector:** Cards for each connected `SocialAccount` (Facebook Page / Instagram Professional) showing last audit date and connection health.
- **Configuration:** Lookback window (`Last 30 days` | `Last 90 days` — noting Meta's 90-day Page Insights limit) + `Start Audit` primary CTA (`POST /api/audits` → `202 Accepted`).

## 2. Audit Processing (`/audits/[id]/processing`)
- **Live Stepper (`GET /api/audits/:id/status`):**
  1. `PENDING` — Queuing audit job
  2. `COLLECTING` — Fetching authorized Meta insights & media
  3. `SCORING` — Computing deterministic KPIs & health scores
  4. `ANALYZING` — Synthesizing structured recommendations via Claude
  5. `COMPLETED` — Redirects to Audit Results Overview
- **Fallback State (`COMPLETED_WITHOUT_AI`):** Shows deterministic metrics immediately with a `"Retry AI Insights"` button if Claude fails.

## 3. Audit Results Overview & Detailed Report (`/audits/[id]`)
- **Header:** Account badge, audit window (`Nov 14 – Dec 14`), `Verified Meta Data` timestamp, and **`Export Report`** dropdown (`Export PDF` [V2] / `Copy Markdown Summary` / `Download JSON`).
- **Performance Score Card:** Composite `0–100` score ring/bar (`tabular-nums`) + 4 deterministic pillar sub-scores (`Reach & Discovery`, `Engagement Quality`, `Content Consistency`, `Format Diversity`).
- **Engagement Analysis:** Engagement rate, likes/comments/saves/shares breakdown (`views` on IG v22.0+), with explicit `"Unavailable"` badges where Meta returns `data: []`.
- **Audience Analysis:** Follower count, net growth/profile views, and clear notice if `<100` follower threshold blocks demographic breakdowns.
- **Content Performance:** Top & bottom performing posts table (`overflow-x-auto`) + format comparison bar chart (Reels vs. Carousels vs. Static).
- **Posting Consistency:** Weekly cadence chart vs. target frequency and day-of-week distribution.
- **AI Recommendations:** Dedicated section clearly titled **"AI-Generated Recommendations (Claude)"** with priority pills (`High`, `Medium`, `Low`), `evidenceMetricKeys` tags linking back to verified metrics, rationale, and numbered action steps.
