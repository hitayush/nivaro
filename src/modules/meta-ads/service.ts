import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { AppError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { collectMetaAdsSnapshot, normalizeAdAccountId } from "@/lib/integrations/meta-ads-collector";
import { discoverAuthorizedAdAccounts } from "@/lib/integrations/meta-client";
import { runAdsAuditEngine } from "@/modules/ads-audit-engine/engine";
import { decryptToken } from "@/modules/meta-oauth/crypto";

async function assertOrgAdminOrOwner(userId: string, organizationId: string) {
  const membership = await db.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    select: { role: true },
  });
  if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
    throw new ForbiddenError("Only organization owners or admins can manage Meta ad accounts");
  }
}

function getEncryptionKey(): string {
  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;
  if (!encryptionKey) {
    throw new AppError("SERVER_MISCONFIGURED", "TOKEN_ENCRYPTION_KEY is missing", 500);
  }
  return encryptionKey;
}

export async function discoverOrgAdAccounts(params: {
  organizationId: string;
  connectionId?: string;
}) {
  const encryptionKey = getEncryptionKey();

  const connection = await db.metaConnection.findFirst({
    where: {
      organizationId: params.organizationId,
      ...(params.connectionId ? { id: params.connectionId } : {}),
      status: "ACTIVE",
    },
    orderBy: { updatedAt: "desc" },
  });

  if (!connection) {
    throw new NotFoundError("No active Meta connection found for this organization");
  }

  const userToken = decryptToken(
    {
      encryptedToken: connection.encryptedUserToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag,
    },
    encryptionKey,
  );

  try {
    const adAccounts = await discoverAuthorizedAdAccounts(userToken);
    return {
      connectionId: connection.id,
      adAccounts: adAccounts.map((acct) => ({
        externalAdAccountId: normalizeAdAccountId(acct.id),
        name: acct.name ?? acct.id,
        currency: acct.currency ?? "USD",
        accountStatus: acct.account_status ?? null,
        timezoneName: acct.timezone_name ?? null,
        amountSpent: acct.amount_spent ?? null,
      })),
    };
  } catch (error) {
    if (error instanceof AppError && error.code === "META_REAUTH_REQUIRED") {
      await db.metaConnection.update({
        where: { id: connection.id },
        data: { status: "REAUTH_REQUIRED" },
      });
    }
    throw error;
  }
}

export const selectAdAccountSchema = z.object({
  connectionId: z.string().min(1),
  externalAdAccountId: z.string().min(1),
});

export async function selectOrgAdAccount(params: {
  userId: string;
  organizationId: string;
  input: z.infer<typeof selectAdAccountSchema>;
}) {
  await assertOrgAdminOrOwner(params.userId, params.organizationId);
  const encryptionKey = getEncryptionKey();

  const connection = await db.metaConnection.findFirst({
    where: {
      id: params.input.connectionId,
      organizationId: params.organizationId,
      status: "ACTIVE",
    },
  });
  if (!connection) {
    throw new NotFoundError("Active Meta connection not found");
  }

  const userToken = decryptToken(
    {
      encryptedToken: connection.encryptedUserToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag,
    },
    encryptionKey,
  );

  const normalizedId = normalizeAdAccountId(params.input.externalAdAccountId);
  const discovered = await discoverAuthorizedAdAccounts(userToken);
  const target = discovered.find((a) => normalizeAdAccountId(a.id) === normalizedId);
  if (!target) {
    throw new NotFoundError("Authorized Meta ad account not found");
  }

  return db.adAccount.upsert({
    where: {
      organizationId_externalAdAccountId: {
        organizationId: params.organizationId,
        externalAdAccountId: normalizedId,
      },
    },
    update: {
      metaConnectionId: connection.id,
      name: target.name ?? normalizedId,
      currency: target.currency ?? "USD",
      timezoneName: target.timezone_name ?? null,
      accountStatus: target.account_status ?? null,
      isActive: true,
    },
    create: {
      organizationId: params.organizationId,
      metaConnectionId: connection.id,
      externalAdAccountId: normalizedId,
      name: target.name ?? normalizedId,
      currency: target.currency ?? "USD",
      timezoneName: target.timezone_name ?? null,
      accountStatus: target.account_status ?? null,
      isActive: true,
    },
    select: {
      id: true,
      externalAdAccountId: true,
      name: true,
      currency: true,
      timezoneName: true,
      accountStatus: true,
      isActive: true,
      lastSyncedAt: true,
    },
  });
}

export async function listOrgAdAccounts(organizationId: string) {
  return db.adAccount.findMany({
    where: { organizationId, isActive: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      externalAdAccountId: true,
      name: true,
      currency: true,
      timezoneName: true,
      accountStatus: true,
      isActive: true,
      lastSyncedAt: true,
    },
  });
}

export const runAdsAuditSchema = z.object({
  adAccountId: z.string().min(1),
  windowDays: z.union([z.literal(30), z.literal(60), z.literal(90)]).default(90),
});

export async function runAdsAuditForAccount(params: {
  userId: string;
  organizationId: string;
  input: z.infer<typeof runAdsAuditSchema>;
}) {
  const encryptionKey = getEncryptionKey();

  const adAccount = await db.adAccount.findFirst({
    where: {
      id: params.input.adAccountId,
      organizationId: params.organizationId,
      isActive: true,
    },
    include: { metaConnection: true },
  });

  if (!adAccount) {
    throw new NotFoundError("Ad account not found in this organization");
  }
  if (adAccount.metaConnection.status !== "ACTIVE") {
    throw new AppError("META_REAUTH_REQUIRED", "Meta connection requires reauthorization", 409);
  }

  // End 1 day ago optionally? Use today as end date so live campaigns show current spend immediately.
  const windowEnd = new Date();
  const windowStart = new Date(windowEnd.getTime() - params.input.windowDays * 24 * 60 * 60 * 1000);

  const created = await db.adsAudit.create({
    data: {
      organizationId: params.organizationId,
      adAccountId: adAccount.id,
      triggeredByUserId: params.userId,
      status: "COLLECTING",
      currency: adAccount.currency,
      windowStart,
      windowEnd,
    },
    select: { id: true },
  });

  try {
    const userToken = decryptToken(
      {
        encryptedToken: adAccount.metaConnection.encryptedUserToken,
        iv: adAccount.metaConnection.tokenIv,
        authTag: adAccount.metaConnection.tokenAuthTag,
      },
      encryptionKey,
    );

    const snapshot = await collectMetaAdsSnapshot({
      adAccountId: adAccount.externalAdAccountId,
      accessToken: userToken,
      windowStart,
      windowEnd,
    });

    const report = runAdsAuditEngine({
      adAccountId: adAccount.externalAdAccountId,
      currency: adAccount.currency,
      since: snapshot.since,
      until: snapshot.until,
      truncated: snapshot.truncated,
      dailyAccountInsights: snapshot.dailyAccountInsights,
      monthlyCampaignInsights: snapshot.monthlyCampaignInsights,
    });

    await db.$transaction([
      db.adsAudit.update({
        where: { id: created.id },
        data: {
          status: "COMPLETED",
          totalSpend: report.spendSummary.totalSpend,
          leadClicks: report.leadPerformance.totalClicks,
          clicksPerWeek: report.clickFrequency.clicksPerWeek,
          avgFrequency: report.clickFrequency.avgMetaFrequency,
          roasStatus: report.roasDiagnosis.status,
          reportJson: report as unknown as Prisma.InputJsonValue,
          completedAt: new Date(),
        },
      }),
      db.adAccount.update({
        where: { id: adAccount.id },
        data: { lastSyncedAt: new Date() },
      }),
    ]);

    return { adsAuditId: created.id, status: "COMPLETED" as const };
  } catch (error) {
    if (error instanceof AppError && error.code === "META_REAUTH_REQUIRED") {
      await db.metaConnection.update({
        where: { id: adAccount.metaConnectionId },
        data: { status: "REAUTH_REQUIRED" },
      });
    }
    const code = error instanceof AppError ? error.code : "ADS_AUDIT_FAILED";
    const message = error instanceof Error ? error.message : "Paid ads audit execution failed";
    await db.adsAudit.update({
      where: { id: created.id },
      data: {
        status: "FAILED",
        errorCode: code,
        errorMessage: message,
        completedAt: new Date(),
      },
    });
    throw error;
  }
}

export async function listOrgAdsAudits(organizationId: string, adAccountId?: string) {
  return db.adsAudit.findMany({
    where: {
      organizationId,
      ...(adAccountId ? { adAccountId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: {
      id: true,
      status: true,
      currency: true,
      totalSpend: true,
      leadClicks: true,
      clicksPerWeek: true,
      avgFrequency: true,
      roasStatus: true,
      windowStart: true,
      windowEnd: true,
      createdAt: true,
      completedAt: true,
      adAccount: {
        select: { id: true, name: true, externalAdAccountId: true, currency: true },
      },
    },
  });
}

export async function getAdsAuditReport(organizationId: string, adsAuditId: string) {
  const audit = await db.adsAudit.findFirst({
    where: { id: adsAuditId, organizationId },
    include: {
      adAccount: {
        select: { id: true, name: true, externalAdAccountId: true, currency: true },
      },
    },
  });
  if (!audit) {
    throw new NotFoundError("Paid ads audit report not found");
  }
  return audit;
}
