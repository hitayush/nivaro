# Nivaro: Report of Work Completed

**Period covered:** 14 December 2026 to 16 December 2026
**Status date:** 16 December 2026

---

## 1. Summary

In three days the team set up the Nivaro codebase, documented the architecture, and built a first version of the web application: sign-up and login, organizations, Facebook (Meta) account connection, an Instagram/Facebook organic audit, AI recommendations, a dashboard and a public landing page.

On 16 December the MVP scope was narrowed and changed. The MVP must now show **how Nivaro fetches data from the Meta Graph API and Marketing API** and answer five questions: ad spend over 3 months, clicks on lead ads, click frequency, ROAS drop diagnosis for sales campaigns, and Reels/post engagement.

Four of those five questions are about **paid ads**. The work done so far covers **organic** Instagram and Facebook data only. The ads work (Marketing API) has not started yet and is the main focus of the 17 to 19 December plan (see `MVP-TIMELINE.md`).

---

## 2. Work completed

### 2.1 Planning and documentation (14 Dec)
- Product, competitor, design, Meta API and Claude API research notes (`docs/research/`).
- System architecture, database design, API design and animation guidelines (`docs/architecture/`, `docs/database/`, `docs/api/`).
- Seven architecture decision records (`docs/decisions/`), including: modular monolith, Next.js backend, PostgreSQL with Prisma, deterministic audit engine, Claude for recommendations only, encrypted Meta token storage.
- Brand and design system (orange, off-white, black) in `DESIGN.md`.

### 2.2 Application foundation (14 Dec)
- Next.js (App Router) project with TypeScript, Tailwind CSS and base UI components.
- Database schema with 10 tables: User, Organization, Membership, MetaConnection, SocialAccount, Audit, AuditMetric, AuditScore, AuditRecommendation, ActivityLog.
- Email and password sign-up, login, logout and sessions.
- Organization creation.

### 2.3 Meta integration (14 Dec)
- Facebook Login (OAuth) with state check and code exchange for a long-lived token.
- Meta tokens encrypted before being stored.
- Discovery of the Facebook Pages the user manages and their linked Instagram Professional accounts.
- Data collection for organic content:
  - Instagram: follower count, recent posts, and per-post likes, comments, views, reach, saves and shares.
  - Facebook Page: follower count and recent posts (shares only).
- Handling for expired tokens and Meta rate limits.

### 2.4 Audit engine and AI (14 Dec)
- Audit engine that calculates engagement rate, average views and reach per post, posting frequency, save/share share, format mix and top/bottom posts, plus pillar and overall scores.
- AI advisor that sends the computed audit (not raw data) to Claude and checks the response format before saving it.
- Unit tests for the audit engine, AI response checks, token encryption and authentication.

### 2.5 User interface (14 to 15 Dec)
- Dashboard layout, overview page, connected accounts manager, run-audit form, audit status tracking and an audit report page.
- Charts for engagement trend and content format breakdown.
- Public landing page with navigation and a sample report preview.

---

## 3. Review findings on the existing code

A review on 15 to 16 December found problems in the data collection and audit calculation that must be fixed before any numbers are shown to a client:

| Finding | Effect |
|---|---|
| Missing values (for example likes on Facebook posts, which are not fetched) are counted as 0 | Facebook audits would show close to 0% engagement even for active pages |
| The engagement rate silently switches from "per reach" to "per follower" when reach is missing | Two audits with the same label can mean different things |
| Any Meta error is recorded as "metric unavailable" | A real failure cannot be told apart from a metric Meta does not offer |
| Only the latest 25 posts are fetched, with no pagination | Busy accounts get audited on part of their posts, without a warning |
| Raw Meta responses are not saved | Numbers cannot be traced or re-checked |
| A neutral score of 50 is used when reach data is missing | The overall score includes a number that did not come from data |
| The Meta API version (v22.0) and metric list have not been checked against a live account | Some fields may no longer behave as documented |

**Decision:** the MVP is being built as standalone scripts that fetch, save, clean and report on Meta data step by step, and are checked against Meta Ads Manager and Instagram Insights. Once verified, they will replace the current collection and audit code inside the app.

---

## 4. Current status against the MVP requirements

| MVP requirement | Status |
|---|---|
| Fetch records from Meta Graph API | Partly done: organic Instagram/Facebook data via OAuth. Not yet verified on a live account. |
| Ad spend in the last 3 months | Not started (needs Marketing API and `ads_read` permission) |
| Click counts on lead ads | Not started |
| Click frequency | Not started |
| ROAS drop diagnosis and optimization for sales campaigns | Not started; method defined (see `MVP-TIMELINE.md`, section 4) |
| Engagement on Reels and posts | Partly done: data is fetched; calculations need the fixes listed in section 3 |

---

## 5. Not verified yet

- Project dependencies were not installed on the review machine, so the build, type checks and unit tests have **not been run** as part of this report.
- No database migrations have been created or applied yet.
- No end-to-end run against a real Meta account has been recorded.

---

## 6. Next steps

See `MVP-TIMELINE.md`. In short:

1. **16 Dec:** confirm Meta app access, demo ad account and Instagram account, and a token with the needed permissions.
2. **17 Dec:** probe the Meta APIs and collect 3 months of ads and Instagram data.
3. **18 Dec:** clean the data and generate the report for the five questions.
4. **19 Dec:** verify every number against Meta Ads Manager and Instagram Insights, then deliver.
