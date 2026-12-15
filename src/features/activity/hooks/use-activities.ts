"use client";

import { useQuery } from "@tanstack/react-query";

import { listActivities } from "@/features/activity/api/list-activities";
import { createQueryKey } from "@/lib/query/query-keys";

type UseActivitiesOptions = {
  referenceId: string;
  enabled?: boolean;
};

export function useActivities({ referenceId, enabled = true }: UseActivitiesOptions) {
  return useQuery({
    queryKey: createQueryKey("activities", "list", referenceId),
    enabled: enabled && referenceId.trim() !== "",
    queryFn: () => listActivities({ referenceId }),
  });
}