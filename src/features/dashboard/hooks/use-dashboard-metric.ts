"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getDashboardMetric,
  type DashboardParams,
  type DashboardPath,
} from "@/features/dashboard/api/dashboard-metrics";
import { createQueryKey } from "@/lib/query/query-keys";

export function useDashboardMetric<Path extends DashboardPath>(
  path: Path,
  params: DashboardParams<Path>
) {
  return useQuery({
    queryKey: createQueryKey("dashboard", path, params ?? null),
    queryFn: ({ signal }) => getDashboardMetric(path, params, signal),
  });
}
