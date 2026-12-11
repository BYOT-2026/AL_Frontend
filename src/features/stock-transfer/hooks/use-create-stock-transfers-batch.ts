"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createStockTransfersBatch,
  type StockTransferBatchResult,
} from "@/features/stock-transfer/api/create-stock-transfers-batch";
import type { StockTransferCreateRequest } from "@/features/stock-transfer/model/stock-transfer.types";
import { createQueryKey } from "@/lib/query/query-keys";

export type CreateStockTransfersBatchInput = {
  entries: { index: number; request: StockTransferCreateRequest }[];
};

export function useCreateStockTransfersBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: CreateStockTransfersBatchInput
    ): Promise<StockTransferBatchResult[]> => {
      return createStockTransfersBatch(input.entries);
    },
    onSuccess: async (results) => {
      const anySuccess = results.some((row) => row.kind === "success");
      if (!anySuccess) return;
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: createQueryKey("stock-transfers"),
        }),
        queryClient.invalidateQueries({
          queryKey: createQueryKey("inventory"),
        }),
      ]);
    },
  });
}