"use client";

import { useQuery } from "@tanstack/react-query";

import { listActivities } from "@/features/activity/api/list-activities";
import { createQueryKey } from "@/lib/query/query-keys";

export function useActivityNotificationsList({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) {
  return useQuery({
    queryKey: createQueryKey("activities", "list", "notifications"),
    enabled,
    queryFn: () => listActivities({ limit: 100, offset: 0 }),
  });
}