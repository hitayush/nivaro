import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { clearSessionCookie, requireSession } from "@/modules/auth/session";

export async function POST() {
  try {
    await requireSession();
    await clearSessionCookie();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
