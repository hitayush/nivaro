import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { buildMetaConnectUrl } from "@/modules/meta-oauth/service";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const redirectTo = searchParams.get("redirectTo") ?? "/dashboard";

    const authUrl = await buildMetaConnectUrl({
      userId: session.userId,
      organizationId: session.organizationId,
      redirectTo,
    });

    if (searchParams.get("mode") === "json") {
      return NextResponse.json({ authUrl }, { status: 200 });
    }

    return NextResponse.redirect(authUrl);
  } catch (error) {
    return toErrorResponse(error);
  }
}
