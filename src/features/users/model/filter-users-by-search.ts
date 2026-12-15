import { listSearchTokens } from "@/lib/search/list-haystack-search";
import { userStatusMatchesSearchToken } from "@/features/users/model/format-user-status";
import { resolveRoleDisplayName } from "@/features/users/model/resolve-role-display-name";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";

/** Status column values — exact match so tokens are not matched inside other fields. */
const STATUS_SEARCH_TERMS = new Set(["active", "inactive", "disabled"]);

function fieldIncludes(value: string, token: string): boolean {
  return value.toLowerCase().includes(token);
}

function roleMatchesToken(
  roleCode: string,
  roleDisplayName: string,
  token: string
): boolean {
  if (fieldIncludes(roleCode, token) || fieldIncludes(roleDisplayName, token)) {
    return true;
  }

  const code = roleCode.toLowerCase();
  return code.split(/[_\s]+/).some(
    (segment) => segment === token || segment.startsWith(token)
  );
}

function userMatchesToken(
  user: UserListItem,
  roles: readonly RoleOption[],
  token: string
): boolean {
  if (STATUS_SEARCH_TERMS.has(token)) {
    return userStatusMatchesSearchToken(user.status, token);
  }

  const roleDisplay = resolveRoleDisplayName(user.role, roles);

  if (roleMatchesToken(user.role, roleDisplay, token)) {
    return true;
  }

  const scalarFields = [
    user.username,
    user.firstName,
    user.lastName,
    user.phone ?? "",
  ];

  return scalarFields.some((field) => fieldIncludes(field, token));
}

/**
 * Matches username, name, role (code + display, segment-aware), status, and phone.
 * Status tokens `active` / `disabled` match the Status column only. All tokens AND.
 */
export function filterUsersBySearch(
  users: UserListItem[],
  query: string,
  roles: readonly RoleOption[] = []
): UserListItem[] {
  const tokens = listSearchTokens(query);
  if (tokens.length === 0) return users;

  return users.filter((user) =>
    tokens.every((token) => userMatchesToken(user, roles, token))
  );
}