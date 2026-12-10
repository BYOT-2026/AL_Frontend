import type { RoleApiItem } from "@/features/roles/types/role-api.types";

/** User forms and superior-role pickers — only active roles are assignable. */
export function rolesForAssignment(roles: RoleApiItem[]): RoleApiItem[] {
  return roles.filter((role) => role.status === "active");
}