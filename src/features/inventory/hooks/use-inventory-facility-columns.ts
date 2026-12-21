"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";

import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import {
  buildInventoryFacilityColumns,
  type InventoryFacilityColumn,
} from "@/lib/inventory/inventory-facility-columns";
import { createQueryKey } from "@/lib/query/query-keys";

export function useInventoryFacilityColumns(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  const query = useQuery({
    queryKey: createQueryKey("facilities", "list", "all"),
    enabled,
    queryFn: listAllFacilities,
    staleTime: 60_000,
  });

  const columns = React.useMemo((): InventoryFacilityColumn[] => {
    if (!query.data) return [];
    return buildInventoryFacilityColumns(query.data);
  }, [query.data]);

  return {
    columns,
    facilities: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}