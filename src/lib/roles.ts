import type { Account } from "@/types/commerce";

type RoleRow = {
  user_id?: string | null;
  role?: string | null;
};

export function resolveAccountRole(roles: RoleRow[]): Account["role"] {
  return roles.some((item) => item.role === "admin") ? "admin" : "customer";
}

export function resolveAccountRoleForUser(roles: RoleRow[], userId: string): Account["role"] {
  return resolveAccountRole(roles.filter((item) => item.user_id === userId));
}
