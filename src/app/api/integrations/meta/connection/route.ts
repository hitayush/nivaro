import { NextResponse } from "next/server";
import { z } from "zod";
import { toErrorResponse } from "@/lib/errors";
import { requireSession } from "@/modules/auth/session";
import { disconnectMetaConnection } from "@/modules/meta-oauth/service";

const disconnectSchema = z.object({
  connectionId: z.string().min(1),
});

export async function DELETE(request: Request) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const { connectionId } = disconnectSchema.parse(body);

    await disconnectMetaConnection({
      userId: session.userId,
      organizationId: session.organizationId,
      connectionId,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
