"use client";

import { useQuery } from "@tanstack/react-query";

import { listActivitiesForNotifications } from "@/features/activity/api/list-activities-for-notifications";
import { createQueryKey } from "@/lib/query/query-keys";

export const activityNotificationsQueryKey = createQueryKey(
  "activities",
  "list",
  "notifications"
);

type UseActivityNotificationsListOptions = {
  enabled?: boolean;
  refetchOnMount?: boolean | "always";
};

export function useActivityNotificationsList({
  enabled = true,
  refetchOnMount = false,
}: UseActivityNotificationsListOptions = {}) {
  return useQuery({
    queryKey: activityNotificationsQueryKey,
    enabled,
    queryFn: () => listActivitiesForNotifications({ limit: 100, offset: 0 }),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchOnMount,
  });
}

export function usePendingActivityNotificationCount(enabled = true): number {
  const query = useActivityNotificationsList({ enabled });
  return query.data?.items.length ?? 0;
}