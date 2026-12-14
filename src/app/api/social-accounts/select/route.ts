import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import {
  selectOrgSocialAccounts,
  selectSocialAccountsSchema,
} from "@/modules/meta-oauth/service";

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = selectSocialAccountsSchema.parse(body);

    const socialAccounts = await selectOrgSocialAccounts({
      userId: session.userId,
      organizationId: session.organizationId,
      input,
    });

    return NextResponse.json({ socialAccounts }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
