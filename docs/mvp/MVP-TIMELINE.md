# Nivaro MVP: Scope & Timeline

**Prepared:** 16 December 2026
**MVP delivery:** 19 December 2026 (end of day)
**Working days available:** 16 Dec (evening) to 19 Dec, about 3.5 days

---

## 1. What the MVP is

A working proof that Nivaro can **pull real data from the Meta Graph API / Marketing API for one business and turn it into a factual report** that answers five questions:

| # | Question the report answers | Meta source |
|---|---|---|
| 1 | How much did the business spend on ads in the last 3 months? | Marketing API: ad account insights (`spend`) |
| 2 | How many clicks did lead ads / lead campaigns get? | Marketing API: `clicks`, `inline_link_clicks`, lead `actions` |
| 3 | What is the click frequency? | Marketing API: clicks per day / week over 3 months, plus Meta's `frequency` (avg. times each person saw an ad) |
| 4 | For sales campaigns: why did ROAS go down, and how can it be improved? | Marketing API: `spend`, `impressions`, `clicks`, purchase `actions` and `action_values`, `purchase_roas` |
| 5 | How are Reels and posts performing (engagement)? | Instagram Graph API: media list + media insights |

**Format of the MVP:** standalone scripts ("scratchpads") that run locally against a real account and produce a report file (`report.json` + a readable `report.md` / HTML). The MVP is **not** integrated into the web app UI.

---

## 2. In scope / out of scope

### In scope
- **One** Meta ad account and **one** Instagram Professional account (the demo account).
- Fixed period: **last 3 months**, broken down by month and by day; for ROAS, each month is compared with the month before it.
- Campaign-level breakdown (which campaigns spent the money, which are lead vs. sales campaigns).
- Deterministic calculations only: every number in the report comes straight from Meta or from a written formula.
- **ROAS diagnosis** done with a fixed formula (see §4), not guesswork.
- Rule-based optimization suggestions tied to the diagnosis (each suggestion names the metric that triggered it).
- Reels vs. posts engagement comparison (likes, comments, saves, shares, reach, views).
- Raw Meta responses saved to disk so every number can be traced back to its source.

### Out of scope for 19 Dec (moves to the next phase)
- Integration into the Nivaro web app (login, organizations, dashboard, audit history).
- Facebook Page organic analytics.
- Multiple ad accounts / multiple businesses.
- AI-written (Claude) recommendations: the MVP uses transparent rules; Claude comes after the numbers are verified.
- Ad-level / creative-level breakdowns, audience demographics, placements, attribution-window comparisons.
- Scheduling, automatic refresh, PDF export, alerts.
- Meta App Review (the MVP runs in Development Mode on accounts the team has admin access to).

---

## 3. Day-by-day timeline

| Day | Date | Work | Done when |
|---|---|---|---|
| **0** | Wed 16 Dec (evening) | Scope sign-off (this document). Confirm access: Meta app with **Marketing API** added, demo ad account with spend in the last 3 months, IG Professional account, test access token with `ads_read`, `read_insights`, `instagram_basic`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`. | Token works; account IDs known. |
| **1** | Thu 17 Dec | **S0 Probe**: call each endpoint once, save raw responses, record which fields Meta actually returns for the demo account and which API version is current. **S1 Collect**: fetch the full 3-month data set (account + campaign insights by day and by month; IG media + media insights) with pagination and error handling; save raw files. | Raw data for 3 months saved locally; list of available / unavailable fields written down. |
| **2** | Fri 18 Dec | **S2 Normalize**: turn raw responses into clean records; every value is marked *available / unavailable / not tracked / failed* (missing data is never shown as 0). **S3 Report**: compute the five answers, the ROAS diagnosis and the suggestions; generate `report.json` + `report.md`. | Report generated end-to-end from saved data. |
| **3** | Sat 19 Dec | **Verification**: compare every number in the report against Meta Ads Manager and Instagram Insights for the same dates; fix mismatches. Final run, demo walkthrough, hand-over. | All checks in §5 pass; report delivered. |

**Buffer:** none. If access (Day 0) is not ready by the morning of 17 Dec, the timeline slips day-for-day.

---

## 4. How "Why did ROAS go down?" is answered

ROAS can be split exactly into four parts:

```
ROAS = revenue / spend
     = 1000 × CTR × CVR × AOV / CPM

CTR = clicks / impressions        (do people click the ad?)
CVR = purchases / clicks           (do clickers buy?)
AOV = revenue / purchases          (how much does each order bring in?)
CPM = spend / impressions × 1000   (how expensive is it to show the ad?)
```

Comparing two months, the change in ROAS is the sum of the changes in each part (using log changes, so the parts add up exactly). The report shows **which part caused the drop and by how much**: for example: "ROAS fell 32%; 70% of the drop came from higher CPM, 30% from lower CTR."

Each cause maps to a fixed set of suggestions, for example:

| Main cause | Typical reading | Suggested actions |
|---|---|---|
| CPM went up | Audience is saturated or competition rose (check `frequency`) | Broaden or refresh the audience; test new placements |
| CTR went down | Creative fatigue (often with frequency > 3) | Rotate new creatives; test new hooks / formats |
| CVR went down | Landing page, offer or tracking problem | Check landing page and checkout; verify the Pixel / Conversions API |
| AOV went down | Customers buy cheaper items / fewer items | Bundles, upsells, minimum-order offers |

These are labelled as rule-based suggestions in the report, not as facts.

**Requirement:** ROAS can only be calculated if the ad account tracks purchases **with values** (Meta Pixel or Conversions API). If it does not, the report marks ROAS as *not tracked* instead of inventing a number.

---

## 5. Acceptance criteria (how we know the MVP is done)

1. The scripts run end-to-end on the demo account with one command per step.
2. **Spend, clicks, impressions and frequency match Meta Ads Manager** for the same date range (allowing for Meta's normal reporting delay).
3. Reels/posts engagement numbers match Instagram Insights for at least 5 sampled posts.
4. Any metric Meta does not provide is shown as *unavailable* / *not tracked*, never as 0.
5. The ROAS breakdown adds up exactly to the total ROAS change.
6. Every number in the report can be traced to a saved raw Meta response.
7. No access token or secret is stored in Git.

---

## 6. Dependencies and risks

| Risk / dependency | Impact | Mitigation |
|---|---|---|
| No ad account with real spend in the last 3 months | Questions 1–4 cannot be demonstrated | **Must be confirmed on 16 Dec.** |
| Purchases not tracked with value (no Pixel / CAPI) | No ROAS (question 4) | Report shows "not tracked"; diagnosis falls back to CPM / CTR / cost-per-result |
| No lead campaigns on the account | Question 2 has nothing to show | Report shows "no lead campaigns in period" |
| Token missing `ads_read` or IG insight permissions | Data cannot be fetched | Generate the token on Day 0 and test it in S0 |
| Meta reporting delay (up to ~48 h) | Latest days may differ from Ads Manager | Verify against a range ending 2+ days ago |
| Meta API version or metric changes | Fields may be renamed or deprecated | S0 records exactly what Meta returns today |
| Zero buffer in schedule | Any blocker delays delivery | Scope is frozen; anything new goes to the next phase |

## 7. Open questions for the client (needed by 17 Dec morning)

1. **"Click counts on leads"**: do you mean clicks on **lead-generation ads**, the **number of leads** collected, or both? (Plan: show both, plus cost per lead.)
2. **"Click frequency"**: do you mean **how often clicks happen over time** (clicks per day / week), or Meta's **frequency** metric (how many times each person saw an ad)? (Plan: show both, clearly labelled.)
3. Which **ad account** and **Instagram account** should be used for the demo?
4. Is a report file (Markdown / HTML) acceptable as the MVP output, with the dashboard integration in the next phase?
