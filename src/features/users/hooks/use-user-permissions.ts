"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserPermissions } from "@/features/users/api/user-permissions";
import { createQueryKey } from "@/lib/query/query-keys";

export function useUserPermissions(userId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: createQueryKey("users", "permissions", { userId }),
    enabled: enabled && Boolean(userId),
    queryFn: () => getUserPermissions(userId!),
  });
}