"use client";

import { useQueries, useQuery, queryOptions } from "@tanstack/react-query";
import {
  getDashboardMetric,
  type DashboardParams,
  type DashboardPath,
} from "@/features/dashboard/api/dashboard-metrics";
import { createQueryKey } from "@/lib/query/query-keys";

function metricOptions<Path extends DashboardPath>(
  path: Path,
  params: DashboardParams<Path>
) {
  return queryOptions({
    queryKey: createQueryKey("dashboard", path, params ?? null),
    queryFn: ({ signal }) => getDashboardMetric(path, params, signal),
  });
}

export function useDashboardMetric<Path extends DashboardPath>(
  path: Path,
  params?: DashboardParams<Path>
) {
  return useQuery(metricOptions(path, params));
}

export function useBillingTrend(
  periods: readonly import("../model/billing-trend").BillingPeriod[]
) {
  return useQueries({
    queries: periods.map((period) => ({
      ...metricOptions("/api/v1/dashboard/money-snapshot", period),
      staleTime: 60000,
    })),
  });
}
