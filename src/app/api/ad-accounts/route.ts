import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { listOrgAdAccounts } from "@/modules/meta-ads/service";

export async function GET() {
  try {
    const session = await requireSession();
    const adAccounts = await listOrgAdAccounts(session.organizationId);
    return NextResponse.json({ adAccounts }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
