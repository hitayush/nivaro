import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { selectAdAccountSchema, selectOrgAdAccount } from "@/modules/meta-ads/service";

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = selectAdAccountSchema.parse(body);
    const adAccount = await selectOrgAdAccount({
      userId: session.userId,
      organizationId: session.organizationId,
      input,
    });
    return NextResponse.json({ adAccount }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
