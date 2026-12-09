"use client";

import { useQuery } from "@tanstack/react-query";

import { listPermissions } from "@/features/roles/api/list-permissions";
import { createQueryKey } from "@/lib/query/query-keys";

type UsePermissionsListOptions = {
  enabled?: boolean;
};

export function usePermissionsList(options?: UsePermissionsListOptions) {
  return useQuery({
    queryKey: createQueryKey("permissions", "list"),
    queryFn: listPermissions,
    enabled: options?.enabled ?? true,
  });
}