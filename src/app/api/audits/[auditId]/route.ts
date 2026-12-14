import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { getAuditReport } from "@/modules/audits/service";
import { requireSession } from "@/modules/auth/session";

export async function GET(
  _request: Request,
  context: { params: Promise<{ auditId: string }> },
) {
  try {
    const session = await requireSession();
    const { auditId } = await context.params;
    const report = await getAuditReport(session.organizationId, auditId);
    return NextResponse.json({ audit: report }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
