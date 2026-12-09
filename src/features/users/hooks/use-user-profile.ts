"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserById } from "@/features/users/api/get-user";
import { createQueryKey } from "@/lib/query/query-keys";

/**
 * Current (or any) user detail for Profile — GET /api/v1/users/{user_id}.
 */
export function useUserProfile(userId: string | null | undefined) {
  return useQuery({
    queryKey: createQueryKey("users", "detail", userId ?? "unknown"),
    queryFn: () => getUserById(userId!),
    enabled: Boolean(userId),
  });
}
