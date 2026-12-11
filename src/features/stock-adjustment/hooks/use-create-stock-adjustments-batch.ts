"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createStockAdjustmentsBatch,
  type StockAdjustmentBatchResult,
} from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import type { StockAdjustmentCreateRequest } from "@/features/stock-adjustment/model/stock-adjustment.types";
import { createQueryKey } from "@/lib/query/query-keys";

export type CreateStockAdjustmentsBatchInput = {
  entries: { index: number; request: StockAdjustmentCreateRequest }[];
};

export function useCreateStockAdjustmentsBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: CreateStockAdjustmentsBatchInput
    ): Promise<StockAdjustmentBatchResult[]> => {
      return createStockAdjustmentsBatch(input.entries);
    },
    onSuccess: async (results) => {
      const anySuccess = results.some((row) => row.kind === "success");
      if (!anySuccess) return;
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: createQueryKey("stock-adjustments"),
        }),
        queryClient.invalidateQueries({
          queryKey: createQueryKey("inventory"),
        }),
      ]);
    },
  });
}