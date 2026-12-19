import { after } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { AppError, NotFoundError } from "@/lib/errors";
import { collectSocialAccountSnapshot } from "@/lib/integrations/meta-data-collector";
import { buildSanitizedAuditPayload } from "@/modules/ai-advisor/schemas";
import { generateAuditRecommendations } from "@/modules/ai-advisor/service";
import { runDeterministicAudit } from "@/modules/audit-engine/engine";
import { decryptToken } from "@/modules/meta-oauth/crypto";

export const createAuditSchema = z.object({
  socialAccountId: z.string().min(1),
  windowDays: z.union([z.literal(30), z.literal(90)]).default(30),
});

export async function createAuditRun(params: {
  organizationId: string;
  userId: string;
  input: z.infer<typeof createAuditSchema>;
}) {
  const account = await db.socialAccount.findFirst({
    where: {
      id: params.input.socialAccountId,
      organizationId: params.organizationId,
      isActive: true,
    },
    include: { metaConnection: true },
  });

  if (!account) {
    throw new NotFoundError("Social account not found in this organization");
  }
  if (account.metaConnection.status !== "ACTIVE") {
    throw new AppError("META_REAUTH_REQUIRED", "Meta connection requires reauthorization", 409);
  }

  const windowEnd = new Date();
  const windowStart = new Date(windowEnd.getTime() - params.input.windowDays * 24 * 60 * 60 * 1000);

  const audit = await db.audit.create({
    data: {
      organizationId: params.organizationId,
      socialAccountId: account.id,
      triggeredByUserId: params.userId,
      status: "PENDING",
      windowStart,
      windowEnd,
      startedAt: new Date(),
    },
    select: { id: true, status: true, createdAt: true },
  });

  // Schedule execution via Next.js after() so it survives response flush on serverless & Node.
  after(async () => {
    await executeAuditPipeline({
      auditId: audit.id,
      organizationId: params.organizationId,
      windowDays: params.input.windowDays,
    });
  });

  return audit;
}

export async function executeAuditPipeline(params: {
  auditId: string;
  organizationId: string;
  windowDays: number;
}) {
  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;
  if (!encryptionKey) {
    await db.audit.update({
      where: { id: params.auditId },
      data: {
        status: "FAILED",
        errorCode: "SERVER_MISCONFIGURED",
        errorMessage: "TOKEN_ENCRYPTION_KEY is missing",
        completedAt: new Date(),
      },
    });
    return;
  }

  try {
    const audit = await db.audit.findFirst({
      where: { id: params.auditId, organizationId: params.organizationId },
      include: { socialAccount: { include: { metaConnection: true } } },
    });
    if (!audit) return;

    await db.audit.update({ where: { id: audit.id }, data: { status: "COLLECTING" } });

    const token =
      audit.socialAccount.encryptedPageToken &&
      audit.socialAccount.pageTokenIv &&
      audit.socialAccount.pageTokenAuthTag
        ? decryptToken(
            {
              encryptedToken: audit.socialAccount.encryptedPageToken,
              iv: audit.socialAccount.pageTokenIv,
              authTag: audit.socialAccount.pageTokenAuthTag,
            },
            encryptionKey,
          )
        : decryptToken(
            {
              encryptedToken: audit.socialAccount.metaConnection.encryptedUserToken,
              iv: audit.socialAccount.metaConnection.tokenIv,
              authTag: audit.socialAccount.metaConnection.tokenAuthTag,
            },
            encryptionKey,
          );

    const snapshot = await collectSocialAccountSnapshot({
      platform: audit.socialAccount.platform,
      externalAccountId: audit.socialAccount.externalAccountId,
      accessToken: token,
      windowStart: audit.windowStart,
    });

    await db.audit.update({ where: { id: audit.id }, data: { status: "SCORING" } });

    const deterministic = runDeterministicAudit({
      platform: audit.socialAccount.platform,
      windowDays: params.windowDays,
      followersCount: snapshot.followersCount,
      posts: snapshot.posts,
    });

    await db.$transaction([
      db.auditMetric.createMany({
        data: deterministic.metrics.map((m) => ({
          organizationId: params.organizationId,
          auditId: audit.id,
          metricKey: m.metricKey,
          label: m.label,
          value: m.value,
          unit: m.unit,
          availabilityStatus: m.availabilityStatus,
        })),
      }),
      db.auditScore.createMany({
        data: deterministic.scores.map((s) => ({
          organizationId: params.organizationId,
          auditId: audit.id,
          category: s.category,
          score: s.score,
          weight: s.weight,
          rationaleSummary: s.rationaleSummary,
        })),
      }),
      db.audit.update({
        where: { id: audit.id },
        data: {
          postsAnalyzedCount: deterministic.postsAnalyzedCount,
          overallScore: deterministic.overallScore,
          status: "ANALYZING",
        },
      }),
    ]);

    try {
      const sanitizedPayload = buildSanitizedAuditPayload({
        platform: audit.socialAccount.platform,
        windowDays: params.windowDays,
        result: deterministic,
      });

      const aiResult = await generateAuditRecommendations(sanitizedPayload);

      await db.$transaction([
        db.auditRecommendation.createMany({
          data: aiResult.output.recommendations.map((rec) => ({
            organizationId: params.organizationId,
            auditId: audit.id,
            priority: rec.priority,
            category: rec.category,
            title: rec.title,
            rationale: rec.rationale,
            actionSteps: rec.actionSteps,
            evidenceMetricKeys: rec.evidenceMetricKeys,
            expectedImpact: rec.expectedImpact,
          })),
        }),
        db.audit.update({
          where: { id: audit.id },
          data: {
            executiveSummary: aiResult.output.executiveSummary,
            aiModel: aiResult.model,
            aiInputTokens: aiResult.inputTokens,
            aiOutputTokens: aiResult.outputTokens,
            status: "COMPLETED",
            completedAt: new Date(),
          },
        }),
      ]);
    } catch (aiError) {
      const code = aiError instanceof AppError ? aiError.code : "AI_SYNTHESIS_FAILED";
      await db.audit.update({
        where: { id: audit.id },
        data: {
          status: "COMPLETED_WITHOUT_AI",
          errorCode: code,
          errorMessage:
            "Deterministic audit metrics completed, but AI recommendation synthesis failed.",
          completedAt: new Date(),
        },
      });
    }
  } catch (error) {
    const code = error instanceof AppError ? error.code : "AUDIT_PIPELINE_FAILED";
    const message = error instanceof Error ? error.message : "Audit execution failed";
    await db.audit.update({
      where: { id: params.auditId },
      data: {
        status: "FAILED",
        errorCode: code,
        errorMessage: message,
        completedAt: new Date(),
      },
    });
  }
}

export async function getAuditStatus(organizationId: string, auditId: string) {
  const audit = await db.audit.findFirst({
    where: { id: auditId, organizationId },
    select: { id: true, status: true, errorCode: true, completedAt: true, createdAt: true },
  });
  if (!audit) {
    throw new NotFoundError("Audit not found");
  }
  return audit;
}

export async function getAuditReport(organizationId: string, auditId: string) {
  const audit = await db.audit.findFirst({
    where: { id: auditId, organizationId },
    include: {
      socialAccount: {
        select: { id: true, platform: true, displayName: true, username: true },
      },
      metrics: { orderBy: { metricKey: "asc" } },
      scores: { orderBy: { category: "asc" } },
      recommendations: { orderBy: { priority: "asc" } },
    },
  });
  if (!audit) {
    throw new NotFoundError("Audit report not found");
  }
  return audit;
}

export async function listOrgAudits(organizationId: string, socialAccountId?: string) {
  return db.audit.findMany({
    where: {
      organizationId,
      ...(socialAccountId ? { socialAccountId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: {
      id: true,
      status: true,
      overallScore: true,
      postsAnalyzedCount: true,
      windowStart: true,
      windowEnd: true,
      createdAt: true,
      completedAt: true,
      socialAccount: {
        select: { id: true, platform: true, displayName: true, username: true },
      },
    },
  });
}

export async function retryAuditAiSynthesis(organizationId: string, auditId: string) {
  const audit = await db.audit.findFirst({
    where: { id: auditId, organizationId },
    include: {
      socialAccount: { select: { platform: true } },
      metrics: true,
      scores: true,
    },
  });

  if (!audit) {
    throw new NotFoundError("Audit not found");
  }
  if (audit.status !== "COMPLETED_WITHOUT_AI") {
    throw new AppError("INVALID_AUDIT_STATE", "AI synthesis retry is only valid when AI failed", 409);
  }

  const windowDays = Math.max(
    1,
    Math.round((audit.windowEnd.getTime() - audit.windowStart.getTime()) / (24 * 60 * 60 * 1000)),
  );

  const sanitizedPayload = {
    platform: audit.socialAccount.platform,
    windowDays,
    postsAnalyzedCount: audit.postsAnalyzedCount,
    overallScore: audit.overallScore ?? 0,
    metrics: audit.metrics.map((m) => ({
      metricKey: m.metricKey,
      label: m.label,
      value: m.value ? Number(m.value) : null,
      unit: m.unit,
      availabilityStatus: m.availabilityStatus,
    })),
    scores: audit.scores.map((s) => ({
      category: s.category,
      score: s.score,
      weight: Number(s.weight),
      rationaleSummary: s.rationaleSummary,
    })),
    formatBreakdown: {},
    topPosts: [],
  };

  const aiResult = await generateAuditRecommendations(sanitizedPayload);

  await db.$transaction([
    db.auditRecommendation.createMany({
      data: aiResult.output.recommendations.map((rec) => ({
        organizationId,
        auditId: audit.id,
        priority: rec.priority,
        category: rec.category,
        title: rec.title,
        rationale: rec.rationale,
        actionSteps: rec.actionSteps,
        evidenceMetricKeys: rec.evidenceMetricKeys,
        expectedImpact: rec.expectedImpact,
      })),
    }),
    db.audit.update({
      where: { id: audit.id },
      data: {
        executiveSummary: aiResult.output.executiveSummary,
        aiModel: aiResult.model,
        aiInputTokens: aiResult.inputTokens,
        aiOutputTokens: aiResult.outputTokens,
        status: "COMPLETED",
        errorCode: null,
        errorMessage: null,
      },
    }),
  ]);

  return { status: "COMPLETED" as const };
}
