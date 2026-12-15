"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateActivity } from "@/features/activity/api/update-activity";
import type { ActivityUpdateRequest } from "@/features/activity/model/activity.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UpdateActivityVariables = {
  activityId: string;
  body: ActivityUpdateRequest;
};

export function useUpdateActivity(referenceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ activityId, body }: UpdateActivityVariables) =>
      updateActivity(activityId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("activities", "list", referenceId),
      });
    },
  });
}