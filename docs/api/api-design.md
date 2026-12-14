# API Design — Nivaro

**Date:** 2026-12-14  
**Transport:** Next.js App Router Route Handlers (`/api/*`)  
**Validation:** Zod schemas on all request bodies, query params, and external responses  
**Standard Error Envelope:**
```json
{
  "error": {
    "code": "STRING_ERROR_CODE",
    "message": "Human-readable explanation",
    "requestId": "req_..."
  }
}
```

---

## 1. Authentication

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register user & create initial organization | Public | `{ name, email, password, organizationName }` | `201`: `{ user, organization }` + HTTP-only session cookie | `400` Zod validation, `409` email exists |
| `POST` | `/api/auth/login` | Authenticate user | Public | `{ email, password }` | `200`: `{ user, activeOrganizationId }` + session cookie | `400` validation, `401` invalid credentials |
| `POST` | `/api/auth/logout` | Revoke session | Session | Empty | `200`: `{ ok: true }` | `401` unauthenticated |
| `GET` | `/api/auth/me` | Get current user & active org | Session | — | `200`: `{ user, organizations[], activeOrganizationId }` | `401` unauthenticated |

---

## 2. Organization Management

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/organizations` | List user's organizations | Session | — | `200`: `{ organizations[] }` | `401` |
| `POST` | `/api/organizations` | Create a new organization | Session | `{ name }` | `201`: `{ organization }` | `400` validation, `401` |
| `GET` | `/api/organizations/current` | Get active org details & members | Session + Org Member | — | `200`: `{ organization, members[] }` | `401`, `403` not a member |
| `PATCH` | `/api/organizations/current` | Update active org name/settings | Session + `OWNER`/`ADMIN` | `{ name }` | `200`: `{ organization }` | `400`, `401`, `403` insufficient role |

---

## 3. Meta OAuth

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/integrations/meta/connect` | Generate Meta OAuth URL with CSRF `state` | Session + `OWNER`/`ADMIN` | Query: `?redirectTo=/onboarding` | `302` Redirect to Facebook OAuth (or `200` `{ authUrl }`) | `401`, `403` |
| `GET` | `/api/integrations/meta/callback` | Verify `state`, exchange `code` for long-lived token, encrypt & store `MetaConnection` | Session + Signed `state` | Query: `?code=...&state=...` | `302` Redirect to `/onboarding/select-account?connected=true` | `400` invalid/expired `state`, `401`, `502` Meta token exchange failed |
| `DELETE` | `/api/integrations/meta/connection` | Disconnect Meta & revoke stored tokens | Session + `OWNER`/`ADMIN` | `{ connectionId }` | `200`: `{ ok: true }` | `401`, `403`, `404` |

---

## 4. Social Account Discovery & Selection

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/social-accounts/discover` | Fetch authorized FB Pages & linked IG Professional accounts from Meta | Session + Org Member | Query: `?connectionId=...` | `200`: `{ pages: [{ pageId, name, instagramAccount: { igUserId, username, followersCount } | null }] }` | `401`, `403`, `409` Meta reauth required (`190`), `429` Meta rate limit |
| `POST` | `/api/social-accounts/select` | Persist selected Page + IG Professional account(s) for auditing | Session + `OWNER`/`ADMIN` | `{ connectionId, pageId, igUserId? }` | `201`: `{ socialAccounts[] }` | `400` validation, `401`, `403`, `404` connection not found |
| `GET` | `/api/social-accounts` | List connected `SocialAccount`s in active org | Session + Org Member | — | `200`: `{ socialAccounts[] }` | `401`, `403` |

---

## 5. Audit Creation, Status & Reports

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/audits` | Trigger a new marketing audit | Session + Org Member | `{ socialAccountId, windowDays?: 30 | 90 }` | `202`: `{ auditId, status: "PENDING" }` | `400` validation, `401`, `403`, `404` account not in org, `409` reauth required |
| `GET` | `/api/audits/:auditId/status` | Poll audit pipeline progress | Session + Org Member | Path: `auditId` | `200`: `{ auditId, status, updatedAt, errorCode? }` | `401`, `403`, `404` |
| `GET` | `/api/audits/:auditId` | Fetch full audit report (metrics, scores, AI recommendations) | Session + Org Member | Path: `auditId` | `200`: `{ audit, socialAccount, metrics[], scores[], recommendations[] }` | `401`, `403`, `404` |
| `POST` | `/api/audits/:auditId/retry-ai` | Retry Claude synthesis if `status === COMPLETED_WITHOUT_AI` | Session + Org Member | Path: `auditId` | `200`: `{ status, recommendations[] }` | `401`, `403`, `404`, `409` invalid state, `502` Claude unavailable |
| `GET` | `/api/audits` | Paginated audit history for active org | Session + Org Member | Query: `?socialAccountId=&limit=20&cursor=` | `200`: `{ audits[], nextCursor }` | `401`, `403` |

---

## 6. Dashboard Data

| Method | Route | Purpose | Auth | Request | Response (`2xx`) | Error Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/overview` | Aggregated latest audit KPIs, chart time-series, top posts, and top AI recommendations | Session + Org Member | Query: `?socialAccountId=&range=30d` | `200`: `{ socialAccount, latestAudit, kpis[], timeSeries[], topPosts[], recommendations[] }` | `401`, `403`, `404` (or `200` with `latestAudit: null` for empty state) |
