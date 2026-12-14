# ADR-002: Next.js Route Handlers as Backend Transport

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Nivaro uses Next.js App Router for the frontend. We must decide whether to run a separate Express/Fastify/NestJS backend or use Next.js Route Handlers (`app/api/**`) for MVP APIs.

## Decision
Use **Next.js Route Handlers** as a thin HTTP transport layer (authentication, Zod input validation, error-to-HTTP mapping) delegating all business logic to framework-agnostic TypeScript modules in `src/modules/`.

## Consequences
- **Positive:** Single TypeScript codebase, shared Zod schemas between frontend and API, simplified auth cookie handling, zero CORS configuration overhead.
- **Negative:** Long-running background jobs cannot rely on standard serverless HTTP request lifecycles if deployed on strict timeout platforms (addressed in ADR-007).
