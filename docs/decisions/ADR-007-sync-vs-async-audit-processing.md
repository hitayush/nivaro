# ADR-007: Asynchronous Status-Polled Audit Processing

**Status:** Accepted  
**Date:** 2026-12-14

## Context
A full audit involves multiple paginated Meta Graph API calls (account, media, media insights) plus a Claude Messages API call, which can exceed typical synchronous HTTP request timeouts (10–30s) and cause poor UX on button click.

## Decision
Process audits **asynchronously via a state machine** (`PENDING` → `COLLECTING` → `SCORING` → `ANALYZING` → `COMPLETED` | `COMPLETED_WITHOUT_AI` | `FAILED`). `POST /api/audits` returns `202 Accepted` immediately with `auditId`, and the frontend polls `GET /api/audits/:id/status`. Behind the scenes, MVP uses an abstracted `AuditJobRunner` interface (in-process async / `waitUntil` or lightweight runner) that can be swapped for a durable queue post-MVP.

## Consequences
- **Positive:** Prevents HTTP timeouts, gives users real-time stage feedback, and isolates Meta/Claude failures cleanly.
- **Negative:** Requires idempotency guards and status-polling UI; if deployed on serverless functions without `waitUntil`/background workers, a durable job runner (e.g., Trigger.dev/Inngest or dedicated worker) will be needed before production scale.
