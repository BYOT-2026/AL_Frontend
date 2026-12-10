import type { RoleOption } from "@/features/users/types/role-option";

/** Display label for a user row; falls back to the wire code when the role list is stale. */
export function resolveRoleDisplayName(
  roleCode: string,
  roles: readonly RoleOption[]
): string {
  const match = roles.find((role) => role.code === roleCode);
  return match?.name ?? roleCode;
}