import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { updateOrganizationSchema } from "@/modules/organizations/schemas";
import {
  getCurrentOrganization,
  updateCurrentOrganization,
} from "@/modules/organizations/service";

export async function GET() {
  try {
    const session = await requireSession();
    const data = await getCurrentOrganization(session.userId, session.organizationId);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = updateOrganizationSchema.parse(body);
    const organization = await updateCurrentOrganization(
      session.userId,
      session.organizationId,
      input,
    );
    return NextResponse.json({ organization }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
