import type { RolesListViewFilter } from "@/features/roles/model/roles-list-url";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";

export function filterRolesByStatusView(
  roles: RoleApiItem[],
  view: RolesListViewFilter
): RoleApiItem[] {
  if (view === "all") return roles;
  return roles.filter((role) => role.status === view);
}