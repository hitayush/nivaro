# Anthropic Claude API Research — Nivaro

**Date:** 2026-12-14  
**Source Authority:** Official Anthropic Documentation (`docs.anthropic.com` / Claude Console)  
**Purpose:** Define how Nivaro uses the Anthropic Claude API to synthesize verified marketing audit metrics into structured, non-hallucinated recommendations.

---

## 1. API Integration & Structured Outputs (Verified)

- **Endpoint:** Anthropic **Messages API** (`POST /v1/messages` via official `@anthropic-ai/sdk`).
- **Guaranteed JSON Schema Output:** Use Anthropic's native **Structured Outputs** (`output_config.format` with `type: "json_schema"`) or strict `tool_use` (`strict: true`).
  - Constrained decoding guarantees valid JSON matching the exact schema (required fields, enums, types) without brittle regex parsing.
  - Still validate every response with **Zod** at the TypeScript boundary as defense-in-depth.

---

## 2. Anti-Hallucination & Prompt Design Strategy

Nivaro enforces a **strict separation between calculation and synthesis**:

1. **Deterministic Engine First:** TypeScript computes all KPIs, rates, deltas, and scores *before* calling Claude.
2. **Sanitized Structured Input:** Claude receives a compact, versioned JSON payload containing:
   - Account context (platform, category, audit window—**no** OAuth tokens, emails, or PII)
   - Computed metrics (`engagementRate`, `avgViewsPerPost`, `postingCadencePerWeek`, `formatBreakdown`, `auditScore`, `subScores`)
   - Top 3 and bottom 3 posts (anonymized/sanitized captions, format, engagement rate)
3. **System Prompt Guardrails:**
   - Instruct Claude to **never** invent, estimate, or recalculate numbers.
   - Require every recommendation to reference only metric keys/values present in the input JSON (or cite `insufficient_data` when a metric is `null`).
4. **Structured Output Schema (Validated by Zod):**
   - `executiveSummary` (string, concise)
   - `strengths` (array of `{ title, evidenceMetricKey, explanation }`)
   - `prioritizedRecommendations` (array of `{ priority: "high" | "medium" | "low", category, title, rationale, actionSteps[], expectedImpact }`)
   - `contentExperiments` (array of 2–3 concrete post/format experiments)

---

## 3. Token Usage, Cost & Latency Optimization

- **Input Footprint:** Because Nivaro passes aggregated metrics + top/bottom post summaries rather than raw Graph API dumps, a typical audit prompt is ~`1,500–3,000` input tokens and ~`800–1,200` output tokens.
- **Model Selection:**
  - **Primary (MVP):** Claude Sonnet family (balanced reasoning quality, speed, and cost per audit).
  - **Optional Cost Optimization:** Use **Prompt Caching** for static system instructions/rubrics if audit volume grows, or **Message Batches API** (50% discount) for future scheduled overnight audits.
- **Cost Controls:** Track `input_tokens` and `output_tokens` from every Messages API response in the `Audit` record for per-organization cost observability.

---

## 4. Error Handling & Rate Limits

- **Rate Limits:** Enforced per Anthropic organization tier (Requests Per Minute, Input Tokens Per Minute, Output Tokens Per Minute).
- **Resilience:**
  - Set explicit HTTP timeouts (e.g., `30s`) on `@anthropic-ai/sdk` calls.
  - Retry transient `429` (rate limit) and `529` / `5xx` (overloaded/server) responses with exponential backoff + jitter (respecting `Retry-After` header).
  - **Graceful Degradation:** If Claude fails after retries, persist the **deterministic audit metrics and scores** (`PARTIAL_AI_FAILED` or `COMPLETED_WITHOUT_AI` state) so the user still gets their quantitative audit immediately and can retry AI synthesis separately.

---

## 5. Data Privacy & Security (Verified)

- **Zero Training on API Data:** Per Anthropic's commercial API policy, data sent via the Claude API is **not** used to train base models by default.
- **Compliance:** Anthropic maintains SOC 2 Type II and ISO 27001 certifications.
- **Secret Hygiene:** `ANTHROPIC_API_KEY` is strictly server-side; never exposed to client bundles or logged.

---

## 6. Unresolved Claude Questions
1. Pin exact Claude Sonnet model ID at implementation start (e.g., latest stable `claude-sonnet-*` release).
2. Decide maximum retry budget before surfacing "Retry AI Insights" on the audit dashboard.
