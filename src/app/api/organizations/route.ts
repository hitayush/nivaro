import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession, setSessionCookie } from "@/modules/auth/session";
import { createOrganizationSchema } from "@/modules/organizations/schemas";
import { createOrganization, listUserOrganizations } from "@/modules/organizations/service";

export async function GET() {
  try {
    const session = await requireSession();
    const organizations = await listUserOrganizations(session.userId);
    return NextResponse.json({ organizations }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = createOrganizationSchema.parse(body);
    const organization = await createOrganization(session.userId, input);

    await setSessionCookie({
      userId: session.userId,
      organizationId: organization.id,
    });

    return NextResponse.json({ organization }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
