import { NextResponse } from "next/server";
import { AppError, toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { handleMetaOAuthCallback } from "@/modules/meta-oauth/service";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const metaError = searchParams.get("error_description") ?? searchParams.get("error");

    if (metaError) {
      throw new AppError("META_OAUTH_DENIED", metaError, 400);
    }
    if (!code || !state) {
      throw new AppError("MISSING_OAUTH_PARAMS", "Missing code or state in Meta callback", 400);
    }

    const { redirectTo } = await handleMetaOAuthCallback({
      code,
      state,
      sessionUserId: session.userId,
      sessionOrganizationId: session.organizationId,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const destination = new URL(redirectTo, appUrl);
    destination.searchParams.set("metaConnected", "true");
    return NextResponse.redirect(destination);
  } catch (error) {
    return toErrorResponse(error);
  }
}
