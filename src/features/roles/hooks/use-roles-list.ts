"use client";

import { useQuery } from "@tanstack/react-query";

import { listRoles } from "@/features/roles/api/list-roles";
import { createQueryKey } from "@/lib/query/query-keys";

type UseRolesListOptions = {
  enabled?: boolean;
};

/** Roles for New User selector — GET /api/v1/roles. */
export function useRolesList(options?: UseRolesListOptions) {
  return useQuery({
    queryKey: createQueryKey("roles", "list"),
    queryFn: listRoles,
    enabled: options?.enabled ?? true,
  });
}