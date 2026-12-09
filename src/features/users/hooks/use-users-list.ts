"use client";

import { useQuery } from "@tanstack/react-query";

import type { UserListItem } from "@/features/users/types/user-list-item";
import { createQueryKey } from "@/lib/query/query-keys";

/**
 * Users list query — empty until the IAM users API is contracted.
 * Pending → table Skeleton in the screen (Data Display / Skeleton).
 */
export function useUsersList() {
  return useQuery({
    queryKey: createQueryKey("users", "list"),
    queryFn: async (): Promise<UserListItem[]> => [],
  });
}
