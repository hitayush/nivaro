import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { loginSchema } from "@/modules/auth/schemas";
import { loginUser } from "@/modules/auth/service";
import { setSessionCookie } from "@/modules/auth/session";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = loginSchema.parse(body);
    const result = await loginUser(input);

    await setSessionCookie({
      userId: result.user.id,
      organizationId: result.activeOrganizationId,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
