# ADR-003: PostgreSQL and Prisma ORM

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Nivaro stores relational multi-tenant data (`Organization`, `Membership`, `MetaConnection`, `SocialAccount`, `Audit`, `AuditMetric`, `AuditScore`, `AuditRecommendation`) requiring strong integrity, indexing, and versioned schema migrations.

## Decision
Use **PostgreSQL** as the primary relational database and **Prisma ORM** with versioned `prisma migrate` workflows.

## Consequences
- **Positive:** Compile-time TypeScript query safety, clear relational constraints (`UNIQUE(organizationId, ...)`), JSONB support for flexible recommendation steps/activity metadata, and reproducible migrations.
- **Negative:** Requires discipline to enforce `organizationId` filtering on every tenant query.
