import { describe, expect, it } from "vitest";
import { decryptToken, encryptToken, signOAuthState, verifyOAuthState } from "./crypto";

describe("Meta OAuth token encryption (AES-256-GCM)", () => {
  const key = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

  it("encrypts and decrypts tokens round-trip", () => {
    const token = "EAABsbCS1iHgBA...sample-meta-token";
    const encrypted = encryptToken(token, key);
    expect(encrypted.encryptedToken).not.toBe(token);
    expect(decryptToken(encrypted, key)).toBe(token);
  });

  it("throws when ciphertext or authTag is tampered with", () => {
    const encrypted = encryptToken("secret-token", key);
    expect(() =>
      decryptToken({ ...encrypted, encryptedToken: `${encrypted.encryptedToken}AA` }, key),
    ).toThrow();
  });
});

describe("Meta OAuth CSRF state signing", () => {
  const secret = "session-secret-0123456789abcdef";

  it("signs and verifies valid state payloads", () => {
    const now = 1_700_000_000_000;
    const state = signOAuthState(
      { organizationId: "org_1", userId: "usr_1", redirectTo: "/dashboard" },
      secret,
      now,
    );
    const verified = verifyOAuthState(state, secret, now + 60_000);
    expect(verified?.organizationId).toBe("org_1");
    expect(verified?.userId).toBe("usr_1");
    expect(verified?.redirectTo).toBe("/dashboard");
  });

  it("rejects expired or tampered state tokens", () => {
    const now = 1_700_000_000_000;
    const state = signOAuthState(
      { organizationId: "org_1", userId: "usr_1", redirectTo: "/dashboard" },
      secret,
      now,
    );
    expect(verifyOAuthState(`${state}x`, secret, now)).toBeNull();
    expect(verifyOAuthState(state, secret, now + 11 * 60 * 1000)).toBeNull();
  });
});
