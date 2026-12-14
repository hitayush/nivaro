import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";
import { z } from "zod";

const AES_ALGORITHM = "aes-256-gcm";
const OAUTH_STATE_TTL_SECONDS = 60 * 10; // 10 minutes

export interface EncryptedPayload {
  encryptedToken: string;
  iv: string;
  authTag: string;
}

const oauthStateSchema = z.object({
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  redirectTo: z.string().startsWith("/"),
  nonce: z.string().min(8),
  exp: z.number().int().positive(),
});

export type OAuthStatePayload = z.infer<typeof oauthStateSchema>;

function deriveAesKey(rawKey: string): Buffer {
  if (!rawKey || rawKey.length < 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be at least 32 characters");
  }
  return createHash("sha256").update(rawKey, "utf8").digest();
}

export function encryptToken(plaintext: string, rawKey: string): EncryptedPayload {
  const key = deriveAesKey(rawKey);
  const iv = randomBytes(12);
  const cipher = createCipheriv(AES_ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedToken: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

export function decryptToken(payload: EncryptedPayload, rawKey: string): string {
  const key = deriveAesKey(rawKey);
  const iv = Buffer.from(payload.iv, "base64");
  const authTag = Buffer.from(payload.authTag, "base64");
  const ciphertext = Buffer.from(payload.encryptedToken, "base64");

  const decipher = createDecipheriv(AES_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8");
}

export function signOAuthState(
  input: Omit<OAuthStatePayload, "nonce" | "exp">,
  secret: string,
  nowMs = Date.now(),
): string {
  const payload: OAuthStatePayload = {
    ...input,
    nonce: randomBytes(12).toString("hex"),
    exp: Math.floor(nowMs / 1000) + OAUTH_STATE_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyOAuthState(
  state: string,
  secret: string,
  nowMs = Date.now(),
): OAuthStatePayload | null {
  const parts = state.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) {
    return null;
  }

  const expectedSig = createHmac("sha256", secret).update(encoded).digest("base64url");
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const raw: unknown = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    const parsed = oauthStateSchema.safeParse(raw);
    if (!parsed.success) {
      return null;
    }
    if (parsed.data.exp <= Math.floor(nowMs / 1000)) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}
