"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { listPermissions } from "@/features/roles/api/list-permissions";
import { createQueryKey } from "@/lib/query/query-keys";

type UsePermissionsListOptions = {
  enabled?: boolean;
};

export function usePermissionsList(options?: UsePermissionsListOptions) {
  const enabled = useAuthenticatedQueriesEnabled(options?.enabled ?? true);

  return useQuery({
    queryKey: createQueryKey("permissions", "list"),
    queryFn: listPermissions,
    enabled,
  });
}