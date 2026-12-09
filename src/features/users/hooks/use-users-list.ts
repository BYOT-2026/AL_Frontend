"use client";

import { useQuery } from "@tanstack/react-query";

import { listUsers } from "@/features/users/api/list-users";
import { splitPersonName } from "@/features/users/types/user-profile.types";
import type { ListUsersQuery } from "@/features/users/types/user-list.types";
import type { UserListItem } from "@/features/users/types/user-list-item";
import { createQueryKey } from "@/lib/query/query-keys";

type UseUsersListOptions = ListUsersQuery & {
  enabled?: boolean;
};

/** Users list — GET /api/v1/users with filters and pagination metadata. */
export function useUsersList(query: UseUsersListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("users", "list", listQuery),
    enabled,
    queryFn: async () => {
      const page = await listUsers(listQuery);
      const users: UserListItem[] = page.items.map((user) => {
        const { firstName, lastName } = splitPersonName(user.name);
        return {
          id: user.id,
          username: user.login,
          firstName,
          lastName,
          role: user.role,
          status: user.status,
          phone: user.phone,
        };
      });
      return { ...page, users };
    },
  });
}