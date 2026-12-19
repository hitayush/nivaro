import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { discoverOrgAdAccounts } from "@/modules/meta-ads/service";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const connectionId = searchParams.get("connectionId") ?? undefined;
    const data = await discoverOrgAdAccounts({
      organizationId: session.organizationId,
      connectionId,
    });
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
