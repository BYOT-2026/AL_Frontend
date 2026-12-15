"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createActivity } from "@/features/activity/api/create-activity";
import type { ActivityCreateRequest } from "@/features/activity/model/activity.types";
import { createQueryKey } from "@/lib/query/query-keys";

export function useCreateActivity(referenceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ActivityCreateRequest) => createActivity(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("activities", "list", referenceId),
      });
    },
  });
}