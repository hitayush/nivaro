import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { getAdsAuditReport } from "@/modules/meta-ads/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ auditId: string }> },
) {
  try {
    const session = await requireSession();
    const { auditId } = await context.params;
    const audit = await getAdsAuditReport(session.organizationId, auditId);
    return NextResponse.json({ audit }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
