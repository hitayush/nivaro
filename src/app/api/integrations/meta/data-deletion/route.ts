import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const signedRequestPayloadSchema = z.object({
  user_id: z.string().min(1),
  algorithm: z.string().optional(),
  issued_at: z.number().optional(),
});

function parseSignedRequest(signedRequest: string, appSecret: string) {
  const parts = signedRequest.split(".");
  if (parts.length !== 2) return null;
  const [encodedSig, payload] = parts;
  if (!encodedSig || !payload) return null;

  const expectedSig = createHmac("sha256", appSecret).update(payload).digest();
  const actualSig = Buffer.from(encodedSig, "base64url");

  if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
    return null;
  }

  try {
    const raw: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const parsed = signedRequestPayloadSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const appSecret = process.env.META_APP_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!appSecret) {
    return NextResponse.json(
      { error: { code: "META_NOT_CONFIGURED", message: "META_APP_SECRET is not configured" } },
      { status: 503 },
    );
  }

  const formData = await request.formData().catch(() => null);
  const signedRequest = formData?.get("signed_request");

  if (typeof signedRequest !== "string" || !signedRequest) {
    return NextResponse.json(
      { error: { code: "INVALID_REQUEST", message: "Missing signed_request parameter" } },
      { status: 400 },
    );
  }

  const payload = parseSignedRequest(signedRequest, appSecret);
  if (!payload) {
    return NextResponse.json(
      { error: { code: "INVALID_SIGNATURE", message: "Invalid Meta signed_request signature" } },
      { status: 400 },
    );
  }

  const connections = await db.metaConnection.findMany({
    where: { metaUserId: payload.user_id },
    select: { id: true, organizationId: true },
  });

  if (connections.length > 0) {
    const ids = connections.map((c) => c.id);
    await db.$transaction([
      db.metaConnection.updateMany({
        where: { id: { in: ids } },
        data: {
          status: "REVOKED",
          encryptedUserToken: "",
          tokenIv: "",
          tokenAuthTag: "",
        },
      }),
      db.socialAccount.updateMany({
        where: { metaConnectionId: { in: ids } },
        data: {
          isActive: false,
          encryptedPageToken: null,
          pageTokenIv: null,
          pageTokenAuthTag: null,
        },
      }),
      db.adAccount.updateMany({
        where: { metaConnectionId: { in: ids } },
        data: { isActive: false },
      }),
      ...connections.map((conn) =>
        db.activityLog.create({
          data: {
            organizationId: conn.organizationId,
            action: "META_DATA_DELETION_CALLBACK",
            entityType: "MetaConnection",
            entityId: conn.id,
          },
        }),
      ),
    ]);
  }

  const confirmationCode = randomBytes(8).toString("hex");
  const statusUrl = new URL("/data-deletion", appUrl);
  statusUrl.searchParams.set("code", confirmationCode);

  return NextResponse.json(
    {
      url: statusUrl.toString(),
      confirmation_code: confirmationCode,
    },
    { status: 200 },
  );
}
