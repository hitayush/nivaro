import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { CreateOrganizationInput, UpdateOrganizationInput } from "./schemas";

function buildSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "workspace"}-${randomBytes(3).toString("hex")}`;
}

export async function listUserOrganizations(userId: string) {
  const memberships = await db.membership.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: {
      role: true,
      organization: {
        select: { id: true, name: true, slug: true, planTier: true, createdAt: true },
      },
    },
  });

  return memberships.map((m) => ({
    ...m.organization,
    role: m.role,
  }));
}

export async function createOrganization(userId: string, input: CreateOrganizationInput) {
  const slug = buildSlug(input.name);
  return db.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: { name: input.name, slug },
      select: { id: true, name: true, slug: true, planTier: true, createdAt: true },
    });

    await tx.membership.create({
      data: {
        organizationId: organization.id,
        userId,
        role: "OWNER",
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: userId,
        action: "ORGANIZATION_CREATED",
        entityType: "Organization",
        entityId: organization.id,
      },
    });

    return organization;
  });
}

export async function getCurrentOrganization(userId: string, organizationId: string) {
  const membership = await db.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    select: {
      role: true,
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          planTier: true,
          createdAt: true,
          memberships: {
            select: {
              id: true,
              role: true,
              createdAt: true,
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
      },
    },
  });

  if (!membership) {
    throw new ForbiddenError("You do not have access to this organization");
  }

  return {
    organization: {
      id: membership.organization.id,
      name: membership.organization.name,
      slug: membership.organization.slug,
      planTier: membership.organization.planTier,
      createdAt: membership.organization.createdAt,
    },
    currentRole: membership.role,
    members: membership.organization.memberships.map((m) => ({
      id: m.id,
      role: m.role,
      user: m.user,
      joinedAt: m.createdAt,
    })),
  };
}

export async function updateCurrentOrganization(
  userId: string,
  organizationId: string,
  input: UpdateOrganizationInput,
) {
  const membership = await db.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    select: { role: true },
  });

  if (!membership) {
    throw new NotFoundError("Organization not found");
  }
  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new ForbiddenError("Only organization owners or admins can update settings");
  }

  return db.organization.update({
    where: { id: organizationId },
    data: { name: input.name },
    select: { id: true, name: true, slug: true, planTier: true, updatedAt: true },
  });
}
