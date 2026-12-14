import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { getCurrentAuthContext } from "@/modules/auth/service";
import { requireSession } from "@/modules/auth/session";

export async function GET() {
  try {
    const session = await requireSession();
    const context = await getCurrentAuthContext(session.userId, session.organizationId);
    return NextResponse.json(context, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
