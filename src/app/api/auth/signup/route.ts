import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { signupSchema } from "@/modules/auth/schemas";
import { signupWithOrganization } from "@/modules/auth/service";
import { setSessionCookie } from "@/modules/auth/session";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = signupSchema.parse(body);
    const { user, organization } = await signupWithOrganization(input);

    await setSessionCookie({
      userId: user.id,
      organizationId: organization.id,
    });

    return NextResponse.json({ user, organization }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
