# Meta Graph API Research — Nivaro

**Date:** 2026-12-14  
**Source Authority:** Official Meta for Developers documentation (Graph API v21.0 / v22.0+)  
**Purpose:** Ground Nivaro's Facebook Page and Instagram Professional integration strictly in verified Meta API capabilities, permissions, and constraints.

---

## 1. OAuth & Token Lifecycle (Verified)

### 1.1 Facebook Login OAuth Flow
1. Redirect user to `https://www.facebook.com/{version}/dialog/oauth` with `client_id`, `redirect_uri`, `state` (CSRF-bound), and `scope`.
2. Receive authorization `code` on callback; verify `state`.
3. Server-side exchange `code` for a **short-lived User Access Token** (valid ~1–2 hours) via `GET /oauth/access_token`.
4. Server-side exchange short-lived User Token for a **long-lived User Access Token** (valid **~60 days**) via `grant_type=fb_exchange_token`.
5. Query `GET /me/accounts` with the long-lived User Token to obtain **Page Access Tokens**.
   - **Verified behavior:** Page Access Tokens derived from a *long-lived* User Access Token have **no fixed expiration** (they remain valid unless the user changes their password, revokes permissions, or deauthorizes the app).

### 1.2 Token Refresh & Reauthorization
- Long-lived User Access Tokens (~60 days) cannot be silently refreshed indefinitely without user interaction if they expire or are revoked.
- Nivaro must store token `expiresAt`, handle Graph API error code `190` (invalid/expired/revoked token), mark `MetaConnection` as `REAUTH_REQUIRED`, and prompt the user to reconnect via Facebook OAuth.

---

## 2. Asset Discovery Endpoints (Verified)

| Step | Endpoint | Required Permissions | Notes |
| :--- | :--- | :--- | :--- |
| **Discover Facebook Pages** | `GET /{version}/me/accounts?fields=id,name,category,access_token,instagram_business_account` | `pages_show_list` | Returns Pages the user has a role/task on, plus Page Access Tokens. |
| **Discover Linked IG Professional Account** | Included via `instagram_business_account{id,username,name,profile_picture_url,followers_count,media_count}` or `GET /{page-id}?fields=instagram_business_account` | `pages_show_list`, `instagram_basic` | Only **Instagram Professional (Business or Creator)** accounts linked to a Facebook Page are accessible via Facebook Login. Personal IG accounts are unsupported. |

---

## 3. Supported Metrics & Limitations (Verified)

> **Critical v22.0+ Change:** Meta replaced legacy `impressions` and `plays` metrics on Instagram Insights with **`views`**. Requests for deprecated `impressions` or `plays` on v22.0+ media return API errors.

### 3.1 Instagram Professional Metrics

| Metric | Endpoint | Required Permission | Supported Account Type | Availability Limitations & Freshness |
| :--- | :--- | :--- | :--- | :--- |
| `followers_count`, `media_count` | `GET /{ig-user-id}?fields=followers_count,media_count` | `instagram_basic` | IG Business & Creator | Current snapshot; `followers_count` insights require ≥ 100 followers for some demographic breakdowns. |
| `views`, `reach`, `profile_views` | `GET /{ig-user-id}/insights?metric=views,reach,profile_views&period=day` | `instagram_manage_insights` | IG Business & Creator | `metric_type=total_value` supported for aggregated totals; insights can lag up to **48 hours**. |
| `media` list (`id`, `caption`, `media_type`, `media_product_type`, `timestamp`, `like_count`, `comments_count`, `permalink`) | `GET /{ig-user-id}/media` | `instagram_basic` | IG Business & Creator | Paginated (`limit`, cursor). `like_count` may be hidden if user hid like counts. |
| `views`, `reach`, `saved`, `shares` (Media-level) | `GET /{ig-media-id}/insights?metric=views,reach,saved,shares` | `instagram_manage_insights` | IG Business & Creator | Standard metrics reflect **organic** performance unless `total_*` variants are used. Stories expire after **24 hours** unless saved to Highlights or captured via webhook. |

### 3.2 Facebook Page Metrics

| Metric | Endpoint | Required Permission | Supported Account Type | Availability Limitations & Freshness |
| :--- | :--- | :--- | :--- | :--- |
| `fan_count`, `followers_count` | `GET /{page-id}?fields=fan_count,followers_count,name` | `pages_show_list`, `pages_read_engagement` | Facebook Page | Current snapshot. |
| `page_post_engagements`, `page_views_total` | `GET /{page-id}/insights?metric=...&period=day` | `read_insights`, `pages_read_engagement` | Facebook Page | Many Page Insights metrics require **≥ 100 Page likes**; `since`/`until` window capped at **90 days**; updates roughly every **24 hours**. |
| Page Posts (`id`, `message`, `created_time`, `permalink_url`) | `GET /{page-id}/posts` | `pages_read_engagement` | Facebook Page | Paginated; post-level insights queried separately or via field expansion. |

---

## 4. App Review & Access Tiers (Verified)

- **Development Mode:** Works immediately for app Admins, Developers, and Testers.
- **Live Mode (Public Users):** Requires **Meta App Review** (screencasts, step-by-step usage justification, privacy policy URL, data deletion callback URL) for Advanced Access to:
  - `pages_show_list`
  - `pages_read_engagement`
  - `read_insights`
  - `instagram_basic`
  - `instagram_manage_insights`
- **Assumption / Risk:** Meta App Review can take **1–4+ weeks** and requires Business Verification for advanced access. Development and internal QA must proceed in Development Mode while App Review is prepared in parallel.

---

## 5. Rate Limits & Error Handling (Verified)

- **Business Use Case (BUC) Rate Limits:** Pages & IG Insights calls are governed per-asset/Page over a rolling 24-hour window (`4,800 × engaged_users` for Pages).
- **Telemetry Header:** Parse `X-Business-Use-Case-Usage` (`call_count`, `total_cputime`, `total_time`, `estimated_time_to_regain_access`) on every response; proactively throttle if usage approaches 80%.
- **Key Error Handling:**
  - `190`: Invalid/expired OAuth token → mark connection `REAUTH_REQUIRED`.
  - `4`, `17`, `32`, `613`, `80001` / HTTP `429`: Rate limit / throttling → exponential backoff honoring `estimated_time_to_regain_access`.
  - `data: []` (empty insights array): Metric unavailable for account (<100 likes/followers) or timeframe, not necessarily `0`. Audit engine must distinguish `null` (unavailable) from `0`.

---

## 6. Unresolved Meta Questions
1. Confirm exact Graph API version pinned at implementation start (currently **v22.0** recommended).
2. Confirm whether `read_insights` + `pages_read_engagement` covers all desired Page metrics or if Page-level insights will be secondary to Instagram Insights in MVP.
3. Verify whether Business Verification is already completed for the Meta App owner's Business Portfolio.
