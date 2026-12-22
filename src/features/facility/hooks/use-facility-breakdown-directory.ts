"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { createQueryKey } from "@/lib/query/query-keys";

export function useFacilityBreakdownDirectory(
  enabled: boolean
): FacilityBreakdownDirectory {
  const { hasPermission } = useAuth();
  const canReadFacilities = hasPermission("facilities.manage");
  const query = useQuery({
    queryKey: createQueryKey("facilities", "list", "all"),
    queryFn: listAllFacilities,
    enabled: enabled && canReadFacilities,
    staleTime: 60_000,
  });

  return {
    locations: canReadFacilities ? (query.data ?? []) : [],
    status:
      !canReadFacilities || query.isError
        ? "unavailable"
        : query.data
          ? "ready"
          : "loading",
  };
}
