# Product Research — Nivaro

**Date:** 2026-12-14  
**Product:** Nivaro — AI-Powered Social Media Marketing Intelligence Platform  
**Status:** Pre-implementation Product & Market Research

---

## 1. Target Audience & Core Pain Points

### Primary Segments
1. **Small & Medium Businesses (SMBs):** Founders and lean operators who post inconsistently, lack dedicated analysts, and do not know why reach or engagement fluctuates.
2. **Digital Marketing Agencies:** Teams managing 5–50+ client brands who spend hours manually stitching Meta Business Suite screenshots and spreadsheets into monthly audit decks.
3. **Social Media Managers & In-House Marketing Teams:** Practitioners who need fast, objective diagnostics on content formats (Reels vs. Carousels vs. Static), posting cadence, and engagement drop-offs.

### Core Pain Points
- **Per-Seat Pricing Penalty:** Enterprise tools (Sprout Social, Hootsuite) charge steep per-seat fees, making multi-client agency collaboration expensive.
- **90-Day Native Data Silos & Manual Reporting:** Native Meta Business Suite views are fragmented across Facebook Pages and Instagram Insights, requiring manual exports to build client-ready audits.
- **Superficial "AI" Tools:** Most competitors bolt on generic caption generators rather than **analytical AI** that diagnoses performance bottlenecks from real account data.
- **Opaque Metrics & Hallucination Risk:** Marketers distrust black-box AI summaries that invent numbers or blur measured facts with generic advice.

---

## 2. Competitive Landscape

| Competitor | Strengths | Weaknesses / Gaps |
| :--- | :--- | :--- |
| **Sprout Social** | Deep analytics, social listening, Trellis AI summaries, polished reporting. | High per-seat pricing; advanced analytics/listening gated behind expensive add-ons. |
| **Hootsuite** | Broad network coverage, Blue Silk AI, enterprise governance. | Complex UI; high total cost of ownership for lean teams. |
| **Metricool** | Brand-based pricing, accessible multi-channel analytics, competitor tracking. | Competitor history only starts from tracking date; limited diagnostic depth. |
| **Buffer** | Clean UX, transparent pricing, simple AI caption assistance. | Lacks deep audit scoring, cross-format diagnostics, and agency workflows. |
| **Iconosquare** | Strong Instagram/TikTok organic metrics and visual reporting. | Narrower AI strategic synthesis; less focused on automated audit workflows. |

---

## 3. Common Table-Stakes vs. Nivaro Differentiators

### Common Features in Competing Products
- OAuth social account connection
- Engagement, reach, views, and follower growth charts
- Top-performing posts list
- Basic scheduled/exportable reports

### Nivaro Differentiators
1. **Deterministic Audit Engine + Verified AI Synthesis:** Every score, delta, and benchmark is computed deterministically in TypeScript first; Claude receives **only structured, verified metrics** and never invents numbers.
2. **Clear Fact vs. AI Provenance:** UI and data models explicitly separate measured metrics from AI-generated recommendations.
3. **Diagnostic, Action-First Audits:** Instead of dumping 40 raw charts, Nivaro scores specific pillars (Reach & Discovery, Engagement Quality, Posting Cadence, Content Mix) and outputs prioritized, channel-specific actions.
4. **Workspace / Organization-First Model:** Built from day one around isolated organizations (`Organization` + `Membership`) to support both SMB teams and multi-brand agencies cleanly.

---

## 4. Feature Prioritization

### MVP Requirements (Phase 1)
- User authentication & isolated Organization workspace creation
- Facebook OAuth connection (server-side token exchange, encrypted storage)
- Authorized Facebook Page & linked Instagram Professional account discovery/selection
- Data ingestion of account metadata, recent posts/media, and supported insights
- Deterministic Audit Engine (KPI calculation + composite health score + sub-scores)
- Claude API structured recommendation synthesis (validated via Zod)
- Interactive Audit Dashboard (KPIs, Recharts visualizations, top posts, AI recommendations, audit history list)

### Version 2 Features (Post-MVP)
- Multi-account & cross-channel audits (LinkedIn, X, YouTube)
- Scheduled recurring weekly/monthly audits & trend comparisons (audit-over-audit deltas)
- White-label PDF / shareable client audit report links
- Subscription & billing management (Stripe)
- Content calendar / publishing automation workflows

### Long-Term Opportunities
- Competitor benchmarking & industry vertical baselines
- Automated anomaly alerts (reach drop / viral spike detection)
- AI-assisted campaign experimentation & A/B creative diagnostics
- Agency client portal with role-based read-only stakeholder access

---

## 5. Unresolved Product Questions
1. **Pricing Model:** Per-organization/brand tiering vs. audit-credit usage model?
2. **Historical Lookback Window:** Default 30-day vs. 90-day audit window (note Meta's 90-day query ceiling on many Page Insights endpoints)?
3. **Account Support Scope at Launch:** Support Instagram-only (via Facebook Login) or require a linked Facebook Page + Instagram Professional pair in MVP?
