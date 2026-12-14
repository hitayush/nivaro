# ADR-001: Modular Monolith vs. Microservices

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Nivaro is an early-stage SaaS platform with a focused MVP workflow (OAuth → data ingestion → deterministic scoring → Claude synthesis → dashboard). Microservices would introduce distributed network latency, separate deployments, service-to-service auth, and operational overhead before product-market fit.

## Decision
Build Nivaro as a **modular monolith** with strict in-process domain boundaries under `src/modules/<domain>/`, communicating via typed DTOs.

## Consequences
- **Positive:** Fast iteration, atomic database transactions, zero network serialization overhead between modules, single deployment unit.
- **Negative:** Requires discipline to enforce module boundaries via code review/linting so modules do not reach into each other's internal repositories.
- **Reversibility:** High—domain modules (`data-collection`, `audit-engine`, `ai-advisor`) are already isolated and can be extracted into separate workers/services if scale demands.
