import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { listSearchTokens } from "@/lib/search/list-haystack-search";
import { userStatusMatchesSearchToken } from "@/features/users/model/format-user-status";

/** Table action labels — reserved so "edit" / "view" filter by row action, not permission substrings. */
const ACTION_SEARCH_TERMS = new Set(["edit", "view"]);
const STATUS_SEARCH_TERMS = new Set(["active", "disabled"]);

function roleActionLabel(_role: RoleApiItem): string {
  return "edit";
}

function permissionMatchesToken(permission: string, token: string): boolean {
  const key = permission.toLowerCase();
  if (key === token) return true;
  if (token.includes(".")) {
    return key.includes(token);
  }
  return key.split(".").some(
    (segment) => segment === token || segment.startsWith(token)
  );
}

function roleMatchesToken(role: RoleApiItem, token: string): boolean {
  if (ACTION_SEARCH_TERMS.has(token)) {
    return roleActionLabel(role) === token;
  }

  if (STATUS_SEARCH_TERMS.has(token)) {
    return userStatusMatchesSearchToken(role.status, token);
  }

  const rowText = [
    role.name,
    role.code,
    roleActionLabel(role),
    String(role.permissions.length),
    ...role.superiorRoles,
  ]
    .join(" ")
    .toLowerCase();

  if (rowText.includes(token)) return true;

  return role.permissions.some((permission) =>
    permissionMatchesToken(permission, token)
  );
}

/**
 * Matches name, code, Edit action, permission count, permission keys
 * (segment-aware), and superior role codes. All tokens must match (AND).
 */
export function filterRolesBySearch(
  roles: RoleApiItem[],
  query: string
): RoleApiItem[] {
  const tokens = listSearchTokens(query);
  if (tokens.length === 0) return roles;

  return roles.filter((role) =>
    tokens.every((token) => roleMatchesToken(role, token))
  );
}