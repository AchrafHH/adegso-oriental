import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/crypto";

describe("password hashing", () => {
  it("vérifie un mot de passe PBKDF2", async () => {
    const hash = await hashPassword("AdminTest2026!");
    expect(hash.startsWith("pbkdf2$")).toBe(true);
    expect(await verifyPassword("AdminTest2026!", hash)).toBe(true);
    expect(await verifyPassword("autre", hash)).toBe(false);
  });
});
