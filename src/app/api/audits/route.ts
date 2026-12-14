import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { createAuditRun, createAuditSchema, listOrgAudits } from "@/modules/audits/service";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const socialAccountId = searchParams.get("socialAccountId") ?? undefined;
    const audits = await listOrgAudits(session.organizationId, socialAccountId);
    return NextResponse.json({ audits }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = createAuditSchema.parse(body);
    const audit = await createAuditRun({
      organizationId: session.organizationId,
      userId: session.userId,
      input,
    });
    return NextResponse.json({ auditId: audit.id, status: audit.status }, { status: 202 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
