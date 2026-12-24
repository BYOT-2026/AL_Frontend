"use client";

import { useQuery } from "@tanstack/react-query";
import { listRecentLogins } from "@/features/dashboard/api/list-recent-logins";
import { createQueryKey } from "@/lib/query/query-keys";

export function useRecentLogins(userId: string) {
  return useQuery({
    queryKey: createQueryKey("logins", "recent", userId),
    queryFn: ({ signal }) => listRecentLogins(userId, signal),
  });
}
