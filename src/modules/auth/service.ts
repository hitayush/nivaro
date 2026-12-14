import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { AppError, UnauthorizedError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "./password";
import type { LoginInput, SignupInput } from "./schemas";

function buildOrgSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = randomBytes(3).toString("hex");
  return `${base || "workspace"}-${suffix}`;
}

export async function signupWithOrganization(input: SignupInput) {
  const existing = await db.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError("EMAIL_EXISTS", "An account with this email already exists", 409);
  }

  const passwordHash = hashPassword(input.password);
  const slug = buildOrgSlug(input.organizationName);

  const result = await db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    const organization = await tx.organization.create({
      data: {
        name: input.organizationName,
        slug,
      },
      select: { id: true, name: true, slug: true, planTier: true },
    });

    await tx.membership.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "ORGANIZATION_CREATED",
        entityType: "Organization",
        entityId: organization.id,
      },
    });

    return { user, organization };
  });

  return result;
}

export async function loginUser(input: LoginInput) {
  const user = await db.user.findUnique({
    where: { email: input.email },
    include: {
      memberships: {
        orderBy: { createdAt: "asc" },
        take: 1,
        select: { organizationId: true },
      },
    },
  });

  if (!user || !user.passwordHash || !verifyPassword(input.password, user.passwordHash)) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const primaryOrg = user.memberships[0];
  if (!primaryOrg) {
    throw new AppError("NO_ORGANIZATION", "User does not belong to any organization", 403);
  }

  return {
    user: { id: user.id, name: user.name, email: user.email },
    activeOrganizationId: primaryOrg.organizationId,
  };
}

export async function getCurrentAuthContext(userId: string, activeOrganizationId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      memberships: {
        select: {
          role: true,
          organization: {
            select: { id: true, name: true, slug: true, planTier: true },
          },
        },
      },
    },
  });

  if (!user) {
    throw new UnauthorizedError("Session user not found");
  }

  const organizations = user.memberships.map((m) => ({
    ...m.organization,
    role: m.role,
  }));

  const isMember = organizations.some((org) => org.id === activeOrganizationId);
  if (!isMember) {
    throw new UnauthorizedError("Active organization membership is no longer valid");
  }

  return {
    user: { id: user.id, name: user.name, email: user.email },
    organizations,
    activeOrganizationId,
  };
}
