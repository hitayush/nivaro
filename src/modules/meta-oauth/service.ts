import { z } from "zod";
import { db } from "@/lib/db";
import { AppError, ForbiddenError, NotFoundError } from "@/lib/errors";
import {
  discoverAuthorizedPages,
  exchangeCodeForLongLivedToken,
  fetchMetaUser,
  getMetaGraphVersion,
  META_REQUIRED_SCOPES,
} from "@/lib/integrations/meta-client";
import { decryptToken, encryptToken, signOAuthState, verifyOAuthState } from "./crypto";

function getMetaConfig() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri = process.env.META_REDIRECT_URI;
  const sessionSecret = process.env.SESSION_SECRET;
  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;

  if (!appId || !appSecret || !redirectUri) {
    throw new AppError(
      "META_NOT_CONFIGURED",
      "Meta OAuth environment variables (META_APP_ID, META_APP_SECRET, META_REDIRECT_URI) are not configured",
      503,
    );
  }
  if (!sessionSecret || !encryptionKey) {
    throw new AppError("SERVER_MISCONFIGURED", "Server signing/encryption keys are missing", 500);
  }
  return { appId, appSecret, redirectUri, sessionSecret, encryptionKey };
}

async function assertOrgAdminOrOwner(userId: string, organizationId: string) {
  const membership = await db.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    select: { role: true },
  });
  if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
    throw new ForbiddenError("Only organization owners or admins can manage Meta integrations");
  }
}

export async function buildMetaConnectUrl(params: {
  userId: string;
  organizationId: string;
  redirectTo?: string;
}) {
  await assertOrgAdminOrOwner(params.userId, params.organizationId);
  const { appId, redirectUri, sessionSecret } = getMetaConfig();
  const safeRedirect =
    params.redirectTo && params.redirectTo.startsWith("/") ? params.redirectTo : "/dashboard";

  const state = signOAuthState(
    {
      organizationId: params.organizationId,
      userId: params.userId,
      redirectTo: safeRedirect,
    },
    sessionSecret,
  );

  const version = getMetaGraphVersion();
  const authUrl = new URL(`https://www.facebook.com/${version}/dialog/oauth`);
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("scope", META_REQUIRED_SCOPES.join(","));
  authUrl.searchParams.set("response_type", "code");

  return authUrl.toString();
}

export async function handleMetaOAuthCallback(params: {
  code: string;
  state: string;
  sessionUserId: string;
  sessionOrganizationId: string;
}) {
  const { appId, appSecret, redirectUri, sessionSecret, encryptionKey } = getMetaConfig();
  const verifiedState = verifyOAuthState(params.state, sessionSecret);

  if (
    !verifiedState ||
    verifiedState.userId !== params.sessionUserId ||
    verifiedState.organizationId !== params.sessionOrganizationId
  ) {
    throw new AppError("INVALID_OAUTH_STATE", "Invalid or expired Meta OAuth state parameter", 400);
  }

  const { accessToken, expiresAt } = await exchangeCodeForLongLivedToken({
    code: params.code,
    appId,
    appSecret,
    redirectUri,
  });

  const metaUser = await fetchMetaUser(accessToken);
  const encrypted = encryptToken(accessToken, encryptionKey);

  const connection = await db.metaConnection.upsert({
    where: {
      organizationId_metaUserId: {
        organizationId: verifiedState.organizationId,
        metaUserId: metaUser.id,
      },
    },
    update: {
      connectedByUserId: verifiedState.userId,
      encryptedUserToken: encrypted.encryptedToken,
      tokenIv: encrypted.iv,
      tokenAuthTag: encrypted.authTag,
      scopes: [...META_REQUIRED_SCOPES],
      status: "ACTIVE",
      expiresAt,
    },
    create: {
      organizationId: verifiedState.organizationId,
      connectedByUserId: verifiedState.userId,
      metaUserId: metaUser.id,
      encryptedUserToken: encrypted.encryptedToken,
      tokenIv: encrypted.iv,
      tokenAuthTag: encrypted.authTag,
      scopes: [...META_REQUIRED_SCOPES],
      status: "ACTIVE",
      expiresAt,
    },
    select: { id: true, status: true, expiresAt: true },
  });

  await db.activityLog.create({
    data: {
      organizationId: verifiedState.organizationId,
      actorUserId: verifiedState.userId,
      action: "META_CONNECTED",
      entityType: "MetaConnection",
      entityId: connection.id,
    },
  });

  return { connection, redirectTo: verifiedState.redirectTo };
}

export async function disconnectMetaConnection(params: {
  userId: string;
  organizationId: string;
  connectionId: string;
}) {
  await assertOrgAdminOrOwner(params.userId, params.organizationId);

  const existing = await db.metaConnection.findFirst({
    where: { id: params.connectionId, organizationId: params.organizationId },
    select: { id: true },
  });
  if (!existing) {
    throw new NotFoundError("Meta connection not found");
  }

  await db.$transaction([
    db.metaConnection.update({
      where: { id: existing.id },
      data: {
        status: "REVOKED",
        encryptedUserToken: "",
        tokenIv: "",
        tokenAuthTag: "",
      },
    }),
    db.socialAccount.updateMany({
      where: { metaConnectionId: existing.id, organizationId: params.organizationId },
      data: { isActive: false, encryptedPageToken: null, pageTokenIv: null, pageTokenAuthTag: null },
    }),
    db.adAccount.updateMany({
      where: { metaConnectionId: existing.id, organizationId: params.organizationId },
      data: { isActive: false },
    }),
    db.activityLog.create({
      data: {
        organizationId: params.organizationId,
        actorUserId: params.userId,
        action: "META_DISCONNECTED",
        entityType: "MetaConnection",
        entityId: existing.id,
      },
    }),
  ]);
}

export async function discoverOrgSocialAccounts(params: {
  organizationId: string;
  connectionId?: string;
}) {
  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;
  if (!encryptionKey) {
    throw new AppError("SERVER_MISCONFIGURED", "TOKEN_ENCRYPTION_KEY is missing", 500);
  }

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
    const pages = await discoverAuthorizedPages(userToken);
    return {
      connectionId: connection.id,
      pages: pages.map((page) => ({
        pageId: page.id,
        name: page.name,
        category: page.category ?? null,
        followersCount: page.followers_count ?? page.fan_count ?? null,
        instagramAccount: page.instagram_business_account
          ? {
              igUserId: page.instagram_business_account.id,
              username: page.instagram_business_account.username ?? null,
              name: page.instagram_business_account.name ?? null,
              followersCount: page.instagram_business_account.followers_count ?? null,
              mediaCount: page.instagram_business_account.media_count ?? null,
            }
          : null,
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

export const selectSocialAccountsSchema = z.object({
  connectionId: z.string().min(1),
  pageId: z.string().min(1),
  includeInstagram: z.boolean().default(true),
});

export async function selectOrgSocialAccounts(params: {
  userId: string;
  organizationId: string;
  input: z.infer<typeof selectSocialAccountsSchema>;
}) {
  await assertOrgAdminOrOwner(params.userId, params.organizationId);
  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;
  if (!encryptionKey) {
    throw new AppError("SERVER_MISCONFIGURED", "TOKEN_ENCRYPTION_KEY is missing", 500);
  }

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

  const pages = await discoverAuthorizedPages(userToken);
  const targetPage = pages.find((p) => p.id === params.input.pageId);
  if (!targetPage) {
    throw new NotFoundError("Authorized Facebook Page not found in Meta account");
  }

  const encryptedPage = encryptToken(targetPage.access_token, encryptionKey);

  const savedPage = await db.socialAccount.upsert({
    where: {
      organizationId_platform_externalAccountId: {
        organizationId: params.organizationId,
        platform: "FACEBOOK_PAGE",
        externalAccountId: targetPage.id,
      },
    },
    update: {
      metaConnectionId: connection.id,
      displayName: targetPage.name,
      encryptedPageToken: encryptedPage.encryptedToken,
      pageTokenIv: encryptedPage.iv,
      pageTokenAuthTag: encryptedPage.authTag,
      isActive: true,
    },
    create: {
      organizationId: params.organizationId,
      metaConnectionId: connection.id,
      platform: "FACEBOOK_PAGE",
      externalAccountId: targetPage.id,
      displayName: targetPage.name,
      encryptedPageToken: encryptedPage.encryptedToken,
      pageTokenIv: encryptedPage.iv,
      pageTokenAuthTag: encryptedPage.authTag,
      isActive: true,
    },
    select: {
      id: true,
      platform: true,
      externalAccountId: true,
      displayName: true,
      username: true,
      isActive: true,
    },
  });

  const savedAccounts = [savedPage];

  if (params.input.includeInstagram && targetPage.instagram_business_account) {
    const ig = targetPage.instagram_business_account;
    const savedIg = await db.socialAccount.upsert({
      where: {
        organizationId_platform_externalAccountId: {
          organizationId: params.organizationId,
          platform: "INSTAGRAM_PROFESSIONAL",
          externalAccountId: ig.id,
        },
      },
      update: {
        metaConnectionId: connection.id,
        linkedPageId: targetPage.id,
        displayName: ig.name ?? ig.username ?? targetPage.name,
        username: ig.username ?? null,
        encryptedPageToken: encryptedPage.encryptedToken,
        pageTokenIv: encryptedPage.iv,
        pageTokenAuthTag: encryptedPage.authTag,
        isActive: true,
      },
      create: {
        organizationId: params.organizationId,
        metaConnectionId: connection.id,
        platform: "INSTAGRAM_PROFESSIONAL",
        externalAccountId: ig.id,
        linkedPageId: targetPage.id,
        displayName: ig.name ?? ig.username ?? targetPage.name,
        username: ig.username ?? null,
        encryptedPageToken: encryptedPage.encryptedToken,
        pageTokenIv: encryptedPage.iv,
        pageTokenAuthTag: encryptedPage.authTag,
        isActive: true,
      },
      select: {
        id: true,
        platform: true,
        externalAccountId: true,
        displayName: true,
        username: true,
        isActive: true,
      },
    });
    savedAccounts.push(savedIg);
  }

  return savedAccounts;
}
