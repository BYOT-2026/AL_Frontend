import { createStockAdjustment } from "@/features/stock-adjustment/api/create-stock-adjustment";
import type {
  StockAdjustment,
  StockAdjustmentCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

export type StockAdjustmentBatchResult =
  | {
      kind: "success";
      index: number;
      adjustment: StockAdjustment;
    }
  | {
      kind: "error";
      index: number;
      message: string;
    };

export async function createStockAdjustmentsBatch(
  entries: { index: number; request: StockAdjustmentCreateRequest }[]
): Promise<StockAdjustmentBatchResult[]> {
  const settled = await Promise.allSettled(
    entries.map(async (entry) => ({
      index: entry.index,
      adjustment: await createStockAdjustment(entry.request),
    }))
  );

  return settled.map((outcome, outcomeIndex) => {
    const entry = entries[outcomeIndex];
    if (!entry) {
      return {
        kind: "error",
        index: outcomeIndex,
        message: "Adjustment row was missing",
      } as const;
    }

    if (outcome.status === "fulfilled") {
      return {
        kind: "success",
        index: outcome.value.index,
        adjustment: outcome.value.adjustment,
      } as const;
    }

    return {
      kind: "error",
      index: entry.index,
      message: userFacingApiMessage(outcome.reason),
    } as const;
  });
}