# System Architecture — Nivaro (Modular Monolith)

**Date:** 2026-12-14  
**Architecture Style:** Modular Monolith inside Next.js (App Router + Route Handlers)  
**Database:** PostgreSQL + Prisma ORM  

---

## 1. High-Level Architecture & Rationale

Nivaro starts as a **single deployable Next.js modular monolith** with strict internal module boundaries (`src/modules/<domain>/`). Microservices, external message brokers, and separate backend runtimes are intentionally deferred until proven scale bottlenecks justify extraction.

```text
Browser (Next.js App Router UI)
   │
   ▼  HTTPS + Session Cookie
Transport Layer (app/api/** Route Handlers — Auth + Zod Validation)
   │
   ▼  Typed In-Process Calls (organizationId derived from session)
Domain Modules (src/modules/* — Pure Business Logic & Orchestration)
   ├── auth                  ├── audit-engine (pure deterministic)
   ├── organizations         ├── ai-advisor (Claude synthesis)
   ├── meta-oauth            ├── dashboard (read projections)
   ├── social-accounts       ├── audit-history
   └── data-collection       └── billing (future stub)
   │
   ├──► Integration Clients (src/lib/integrations/ — Meta Graph, Claude)
   └──► Persistence Layer (Prisma Repositories — scoped by organizationId)
           └──► PostgreSQL
```

---

## 2. Module Definitions & Boundaries

| # | Module (`src/modules/`) | Responsibilities | Strictly Excluded |
| :- | :--- | :--- | :--- |
| 1 | **`auth`** | Sign-up, sign-in, session issuance/verification, password hashing, CSRF protection. | Business billing, Meta OAuth token logic. |
| 2 | **`organizations`** | Organization creation, `Membership` roles (`OWNER`, `ADMIN`, `MEMBER`), tenant context resolution. | Direct social API calls. |
| 3 | **`meta-oauth`** | Facebook OAuth URL generation (`state` CSRF signing), callback `code` exchange, short→long-lived token exchange, AES-256-GCM encryption/decryption of tokens. | Audit scoring, UI formatting. |
| 4 | **`social-accounts`** | Discovering authorized Facebook Pages & linked Instagram Professional accounts; persisting selected `SocialAccount` records per organization. | Computing audit KPIs. |
| 5 | **`data-collection`** | Fetching account snapshots, posts/media, and insights from Meta Graph API; normalizing responses into typed internal DTOs; handling BUC rate limits. | Scoring formulas, LLM prompts. |
| 6 | **`audit-engine`** | **Pure TypeScript functions** (zero DB/network side effects) computing quantitative `AuditMetric`s and weighted `AuditScore`s from normalized DTOs. | Calling Claude, reading env vars, HTTP calls. |
| 7 | **`ai-advisor`** | Building sanitized structured JSON from verified metrics/scores, calling Anthropic Claude API with JSON Schema, validating output via Zod, persisting `AuditRecommendation`s. | Altering or inventing numerical metrics. |
| 8 | **`dashboard`** | Read-optimized queries aggregating latest `Audit`, `AuditMetric`s, `AuditScore`s, and `AuditRecommendation`s for the UI. | Mutating state or triggering external APIs. |
| 9 | **`audit-history`** | Paginated list of past `Audit` runs per `SocialAccount` / `Organization` and historical score comparisons. | Re-running Meta syncs implicitly. |
| 10 | **`billing` (Future)** | Placeholder boundary for Stripe subscriptions, plan limits (audits/month, connected accounts), and webhooks. | Active checkout in MVP. |

---

## 3. End-to-End Audit Data Flow

1. **Trigger:** Authenticated user submits `POST /api/audits` with `{ socialAccountId, windowDays }`.
2. **Authorization & Setup:** Route handler verifies session + `organizationId` membership, validates input with Zod, creates an `Audit` row (`status: PENDING`), and returns `202 Accepted` with `auditId` (or awaits fast completion / triggers background execution).
3. **Collection (`data-collection`):** Decrypts token from `MetaConnection`, fetches Page/IG metadata, recent media, and supported insights via `src/lib/integrations/meta-client.ts`. Updates `Audit.status = COLLECTING`.
4. **Deterministic Scoring (`audit-engine`):** Pure function calculates engagement rate, reach/views averages, posting cadence, format mix, and 0–100 composite + pillar scores. Persists `AuditMetric` and `AuditScore` rows (`status: SCORING`).
5. **AI Synthesis (`ai-advisor`):** Sends sanitized metrics JSON to Claude via `src/lib/integrations/claude-client.ts`, validates response against Zod, persists `AuditRecommendation` rows, and marks `Audit.status = COMPLETED` (or `COMPLETED_WITHOUT_AI` if Claude fails after retries).
6. **Dashboard Render (`dashboard`):** UI polls `GET /api/audits/:id/status` until terminal state, then renders `GET /api/audits/:id`.

---

## 4. Cross-Cutting Concerns

- **Internal Communication:** Direct TypeScript function/service calls within the same Node.js process. Modules communicate via explicit typed DTOs—never by importing another module's internal Prisma queries directly.
- **Error Handling:** Typed `AppError` hierarchy (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ExternalApiError`, `RateLimitError`) mapped in Route Handlers to `{ error: { code, message, requestId } }`.
- **Background Processing:** MVP uses non-blocking async execution / idempotent status polling (`PENDING` → `COLLECTING` → `SCORING` → `ANALYZING` → `COMPLETED` | `FAILED`) with a clean `AuditJobRunner` interface so a durable queue (e.g., Postgres-backed worker / Inngest / Trigger.dev) can be swapped in post-MVP without rewriting domain modules.
- **Security Boundaries:**
  - Every tenant query requires `organizationId` derived from the verified server session.
  - Meta tokens are encrypted at rest (`AES-256-GCM`) using a server-only `TOKEN_ENCRYPTION_KEY`.
  - Structured logs include `requestId`, `organizationId`, `auditId`, and `module`, with automatic redaction of tokens, headers, and API keys.
