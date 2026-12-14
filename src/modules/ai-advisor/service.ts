import Anthropic from "@anthropic-ai/sdk";
import { AppError } from "@/lib/errors";
import {
  aiAdvisorOutputSchema,
  type AiAdvisorOutput,
  type SanitizedAuditPromptInput,
} from "./schemas";

const SYSTEM_PROMPT = `You are Nivaro's senior social media marketing strategist.
You receive ONLY verified, deterministically computed marketing metrics in JSON.
STRICT RULES:
1. NEVER invent, estimate, or alter any numerical metric, percentage, count, or score.
2. If a metric has value: null or availabilityStatus != "AVAILABLE", treat it as unavailable — NEVER treat it as 0.
3. Every recommendation MUST reference one or more exact metricKey strings from the input JSON in evidenceMetricKeys.
4. Respond ONLY with a valid JSON object matching this exact structure (no markdown fences, no commentary):
{
  "executiveSummary": "string (concise 2-3 sentence summary citing only verified metrics)",
  "recommendations": [
    {
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "category": "string",
      "title": "string",
      "rationale": "string",
      "actionSteps": ["string"],
      "evidenceMetricKeys": ["engagement_rate"],
      "expectedImpact": "string"
    }
  ]
}`;

export interface AiSynthesisResult {
  output: AiAdvisorOutput;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export async function generateAuditRecommendations(
  payload: SanitizedAuditPromptInput,
): Promise<AiSynthesisResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AppError("ANTHROPIC_NOT_CONFIGURED", "ANTHROPIC_API_KEY is not configured", 503);
  }

  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";
  const client = new Anthropic({ apiKey, timeout: 30_000, maxRetries: 2 });

  const response = await client.messages.create({
    model,
    max_tokens: 1400,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Analyze this verified social media audit JSON and return prioritized, actionable recommendations:\n\n${JSON.stringify(payload)}`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new AppError("AI_EMPTY_RESPONSE", "Claude returned an empty response", 502);
  }

  const cleaned = textBlock.text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new AppError("AI_INVALID_JSON", "Claude response could not be parsed as JSON", 502);
  }

  const validated = aiAdvisorOutputSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError("AI_SCHEMA_VALIDATION_FAILED", "Claude output failed schema validation", 502);
  }

  return {
    output: validated.data,
    model: response.model,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}
