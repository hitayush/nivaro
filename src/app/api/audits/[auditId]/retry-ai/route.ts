import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { retryAuditAiSynthesis } from "@/modules/audits/service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ auditId: string }> },
) {
  try {
    const session = await requireSession();
    const { auditId } = await context.params;
    const result = await retryAuditAiSynthesis(session.organizationId, auditId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
