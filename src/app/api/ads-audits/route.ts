import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import {
  listOrgAdsAudits,
  runAdsAuditForAccount,
  runAdsAuditSchema,
} from "@/modules/meta-ads/service";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const adAccountId = searchParams.get("adAccountId") ?? undefined;
    const audits = await listOrgAdsAudits(session.organizationId, adAccountId);
    return NextResponse.json({ audits }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = runAdsAuditSchema.parse(body);
    const result = await runAdsAuditForAccount({
      userId: session.userId,
      organizationId: session.organizationId,
      input,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
