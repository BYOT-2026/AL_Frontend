"use client";

import { useQuery } from "@tanstack/react-query";

import { listFirstDailyLogins } from "@/features/dashboard/api/list-first-daily-logins";
import { createQueryKey } from "@/lib/query/query-keys";

export function useFirstDailyLogins(enabled: boolean, date?: string) {
  return useQuery({
    queryKey: createQueryKey("logins", "first-daily", date ?? null),
    enabled,
    queryFn: () => listFirstDailyLogins(date),
  });
}
