"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelGrnById } from "@/features/grn/api/cancel-grn";
import { createGrn } from "@/features/grn/api/create-grn";
import { submitGrnById } from "@/features/grn/api/submit-grn";
import { updateGrnById } from "@/features/grn/api/update-grn";
import type {
  GrnCreateRequest,
  GrnSubmitRequest,
  GrnUpdateRequest,
} from "@/features/grn/model/grn.types";
import { invalidateGrnListAndDetail } from "@/features/grn/lib/grn-detail-query-cache";

export function useCreateGrnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GrnCreateRequest) => createGrn(body),
    onSuccess: async (grn) => {
      await invalidateGrnListAndDetail(queryClient, grn.id);
    },
  });
}

export function useUpdateGrnMutation(grnId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GrnUpdateRequest) => updateGrnById(grnId, body),
    onSuccess: async () => {
      await invalidateGrnListAndDetail(queryClient, grnId);
    },
  });
}

export function useSubmitGrnMutation(grnId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GrnSubmitRequest = {}) => submitGrnById(grnId, body),
    onSuccess: async () => {
      await invalidateGrnListAndDetail(queryClient, grnId);
    },
  });
}

export function useCancelGrnMutation(grnId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cancelGrnById(grnId),
    onSuccess: async () => {
      await invalidateGrnListAndDetail(queryClient, grnId);
    },
  });
}