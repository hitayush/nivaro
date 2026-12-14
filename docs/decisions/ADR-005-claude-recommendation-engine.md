# ADR-005: Claude API as Structured Recommendation Synthesizer

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Users need actionable marketing strategy recommendations, not just raw numbers. However, LLMs must never invent metrics or output unparseable freeform text.

## Decision
Use the **Anthropic Claude Messages API** (`@anthropic-ai/sdk`) with **native Structured Outputs** (`json_schema`) and **Zod** validation. Claude receives only sanitized, pre-computed metrics/scores and outputs typed recommendations referencing `evidenceMetricKeys`.

## Consequences
- **Positive:** Guaranteed schema compliance, clear provenance between measured facts and AI advice, zero training on commercial API payloads.
- **Negative:** Adds per-audit token cost and external API latency; mitigated by persisting deterministic metrics independently (`COMPLETED_WITHOUT_AI` fallback).
