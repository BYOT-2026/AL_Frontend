"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createStockAdjustment } from "@/features/stock-adjustment/api/create-stock-adjustment";
import { stockAdjustmentFormToCreateRequest } from "@/features/stock-adjustment/model/stock-adjustment-form.schema";
import type { StockAdjustmentFormValues } from "@/features/stock-adjustment/model/stock-adjustment-form.schema";
import { createIdempotencyKey } from "@/lib/api/idempotency-key";
import {
  clearSingleAdjustmentIdempotencyKey,
  readSingleAdjustmentIdempotencyKey,
  writeSingleAdjustmentIdempotencyKey,
} from "@/lib/inventory/stock-write-draft-session";
import { createQueryKey } from "@/lib/query/query-keys";

export function useCreateStockAdjustment() {
  const queryClient = useQueryClient();
  const pendingIdempotencyKeyRef = React.useRef<string | null>(null);

  return useMutation({
    mutationFn: async (values: StockAdjustmentFormValues) => {
      if (!pendingIdempotencyKeyRef.current) {
        pendingIdempotencyKeyRef.current =
          readSingleAdjustmentIdempotencyKey() ?? createIdempotencyKey();
        writeSingleAdjustmentIdempotencyKey(pendingIdempotencyKeyRef.current);
      }
      const body = stockAdjustmentFormToCreateRequest(
        values,
        pendingIdempotencyKeyRef.current
      );
      return createStockAdjustment(body);
    },
    onSuccess: async () => {
      pendingIdempotencyKeyRef.current = null;
      clearSingleAdjustmentIdempotencyKey();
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