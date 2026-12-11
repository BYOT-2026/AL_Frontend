import { createStockTransfer } from "@/features/stock-transfer/api/create-stock-transfer";
import type {
  StockTransfer,
  StockTransferCreateRequest,
} from "@/features/stock-transfer/model/stock-transfer.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

export type StockTransferBatchResult =
  | {
      kind: "success";
      index: number;
      transfer: StockTransfer;
    }
  | {
      kind: "error";
      index: number;
      message: string;
    };

export async function createStockTransfersBatch(
  entries: { index: number; request: StockTransferCreateRequest }[]
): Promise<StockTransferBatchResult[]> {
  const settled = await Promise.allSettled(
    entries.map(async (entry) => ({
      index: entry.index,
      transfer: await createStockTransfer(entry.request),
    }))
  );

  return settled.map((outcome, outcomeIndex) => {
    const entry = entries[outcomeIndex];
    if (!entry) {
      return {
        kind: "error",
        index: outcomeIndex,
        message: "Transfer row was missing",
      } as const;
    }

    if (outcome.status === "fulfilled") {
      return {
        kind: "success",
        index: outcome.value.index,
        transfer: outcome.value.transfer,
      } as const;
    }

    return {
      kind: "error",
      index: entry.index,
      message: userFacingApiMessage(outcome.reason),
    } as const;
  });
}