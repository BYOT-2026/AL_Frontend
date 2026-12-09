import type { UserListItem } from "@/features/users/types/user-list-item";

/**
 * Single search box matches any visible column (username, name, role, status, phone).
 * All whitespace-separated tokens must appear somewhere in the row (case-insensitive).
 */
export function filterUsersBySearch(
  users: UserListItem[],
  query: string
): UserListItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return users;

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return users.filter((user) => {
    const haystack = [
      user.username,
      user.firstName,
      user.lastName,
      user.role,
      user.status,
      user.phone ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}