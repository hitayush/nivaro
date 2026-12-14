# ADR-004: Deterministic Audit Engine

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Relying on an LLM to calculate engagement rates, growth deltas, or health scores risks arithmetic errors, inconsistent scoring across runs, and metric hallucinations.

## Decision
Implement the **Audit Engine (`src/modules/audit-engine/`)** as pure, deterministic TypeScript functions with zero network or database side effects. All KPIs and 0–100 category/overall scores are computed mathematically before any LLM call.

## Consequences
- **Positive:** 100% reproducible scores, fast unit testing without mocks, zero hallucinated numbers, and resilience if the AI provider is temporarily unavailable.
- **Negative:** Scoring weights and thresholds must be explicitly maintained and versioned in TypeScript.
