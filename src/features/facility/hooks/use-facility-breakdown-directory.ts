"use client";

import { useQuery } from "@tanstack/react-query";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { createQueryKey } from "@/lib/query/query-keys";

export function useFacilityBreakdownDirectory(
  enabled: boolean
): FacilityBreakdownDirectory {
  const query = useQuery({
    queryKey: createQueryKey("facilities", "list", "all"),
    queryFn: listAllFacilities,
    enabled,
    staleTime: 60_000,
  });

  return {
    locations: enabled ? (query.data ?? []) : [],
    status:
      !enabled || query.isError
        ? "unavailable"
        : query.data
          ? "ready"
          : "loading",
  };
}
