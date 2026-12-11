import { stockTransferBatchFormSchema } from "@/features/stock-transfer/model/stock-transfer-batch.schema";
import type { StockTransferBatchFormValues } from "@/features/stock-transfer/model/stock-transfer-batch.schema";
import {
  clearStockWriteDraft,
  readStockWriteDraft,
  writeStockWriteDraft,
} from "@/lib/inventory/stock-write-draft-session";

function transferDraftHasContent(values: StockTransferBatchFormValues): boolean {
  return values.lines.some((line) => {
    return (
      line.itemId.trim() !== "" ||
      line.qty.trim() !== "" ||
      line.remarks.trim() !== "" ||
      line.sourceFacilityId.trim() !== "" ||
      line.destinationFacilityId.trim() !== ""
    );
  });
}

export function readStockTransferDraft(): StockTransferBatchFormValues | null {
  return readStockWriteDraft("transfer", stockTransferBatchFormSchema);
}

export function writeStockTransferDraft(
  values: StockTransferBatchFormValues
): void {
  writeStockWriteDraft("transfer", values, transferDraftHasContent);
}

export function clearStockTransferDraft(): void {
  clearStockWriteDraft("transfer");
}