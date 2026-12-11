import { stockAdjustmentBatchFormSchema } from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";
import type { StockAdjustmentBatchFormValues } from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";
import {
  clearStockWriteDraft,
  readStockWriteDraft,
  writeStockWriteDraft,
} from "@/lib/inventory/stock-write-draft-session";

function adjustmentDraftHasContent(
  values: StockAdjustmentBatchFormValues
): boolean {
  return values.lines.some((line) => {
    return (
      line.itemId.trim() !== "" ||
      line.actualQty.trim() !== "" ||
      line.remarks.trim() !== "" ||
      Boolean(line.destination?.trim())
    );
  });
}

export function readStockAdjustmentDraft(): StockAdjustmentBatchFormValues | null {
  return readStockWriteDraft("adjustment", stockAdjustmentBatchFormSchema);
}

export function writeStockAdjustmentDraft(
  values: StockAdjustmentBatchFormValues
): void {
  writeStockWriteDraft("adjustment", values, adjustmentDraftHasContent);
}

export function clearStockAdjustmentDraft(): void {
  clearStockWriteDraft("adjustment");
}