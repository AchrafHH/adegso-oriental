import { describe, expect, it } from "vitest";
import { resolveAccountRole, resolveAccountRoleForUser } from "@/lib/roles";

describe("account roles", () => {
  it("reconnaît un administrateur même s'il a aussi le rôle client", () => {
    expect(
      resolveAccountRole([
        { role: "customer" },
        { role: "admin" },
      ]),
    ).toBe("admin");
  });

  it("garde le rôle client quand aucun rôle admin n'existe", () => {
    expect(resolveAccountRole([{ role: "customer" }])).toBe("customer");
    expect(resolveAccountRole([])).toBe("customer");
  });

  it("lit le rôle admin d'un utilisateur parmi plusieurs comptes", () => {
    expect(
      resolveAccountRoleForUser(
        [
          { user_id: "u1", role: "customer" },
          { user_id: "u1", role: "admin" },
          { user_id: "u2", role: "customer" },
        ],
        "u1",
      ),
    ).toBe("admin");
  });
});
