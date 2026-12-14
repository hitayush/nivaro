import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { signSessionToken, verifySessionToken } from "./session";

describe("auth password hashing", () => {
  it("hashes and verifies matching passwords", () => {
    const hash = hashPassword("SuperSecure123!");
    expect(hash).toContain(":");
    expect(verifyPassword("SuperSecure123!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword!", hash)).toBe(false);
  });

  it("rejects malformed hashes cleanly", () => {
    expect(verifyPassword("anything", "invalid-hash")).toBe(false);
  });
});

describe("auth session tokens", () => {
  const secret = "0123456789abcdef0123456789abcdef";

  it("signs and verifies a valid session token", () => {
    const now = 1_700_000_000_000;
    const token = signSessionToken({ userId: "usr_1", organizationId: "org_1" }, secret, now);
    const verified = verifySessionToken(token, secret, now + 10_000);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe("usr_1");
    expect(verified?.organizationId).toBe("org_1");
  });

  it("rejects tampered tokens and wrong secrets", () => {
    const now = 1_700_000_000_000;
    const token = signSessionToken({ userId: "usr_1", organizationId: "org_1" }, secret, now);
    expect(verifySessionToken(`${token}x`, secret, now)).toBeNull();
    expect(verifySessionToken(token, "wrong-secret-0123456789abcdef", now)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const now = 1_700_000_000_000;
    const token = signSessionToken({ userId: "usr_1", organizationId: "org_1" }, secret, now);
    const eightDaysLater = now + 8 * 24 * 60 * 60 * 1000;
    expect(verifySessionToken(token, secret, eightDaysLater)).toBeNull();
  });
});
