import type { RoleApiItem } from "@/features/roles/types/role-api.types";

/** Table action labels — reserved so "edit" / "view" filter by row action, not permission substrings. */
const ACTION_SEARCH_TERMS = new Set(["edit", "view"]);

function roleActionLabel(role: RoleApiItem): string {
  return role.isSystem ? "view" : "edit";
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

  const rowText = [
    role.name,
    role.code,
    role.isSystem ? "system" : "custom",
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
 * Matches name, code, type, View/Edit action, permission count, permission keys
 * (segment-aware), and superior role codes. All tokens must match (AND).
 */
export function filterRolesBySearch(
  roles: RoleApiItem[],
  query: string
): RoleApiItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return roles;

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return roles.filter((role) =>
    tokens.every((token) => roleMatchesToken(role, token))
  );
}