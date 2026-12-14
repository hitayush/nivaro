import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";

export async function GET() {
  try {
    const session = await requireSession();
    const socialAccounts = await db.socialAccount.findMany({
      where: { organizationId: session.organizationId, isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        platform: true,
        externalAccountId: true,
        linkedPageId: true,
        displayName: true,
        username: true,
        isActive: true,
        lastSyncedAt: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ socialAccounts }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
