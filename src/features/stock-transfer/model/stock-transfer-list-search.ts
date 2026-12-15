import {
  stockTransferCreatedByLabel,
  stockTransferListItemDetailsFromRow,
  stockTransferListPathFromRow,
} from "@/features/stock-transfer/model/stock-transfer-list-display";
import {
  formatStockTransferListReference,
  type StockTransferListRowContext,
} from "@/features/stock-transfer/model/stock-transfer-reference";
import type { StockTransfer } from "@/features/stock-transfer/model/stock-transfer.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";

export function stockTransferMatchesSearch(
  row: StockTransfer,
  rawQuery: string,
  context: {
    listContext: StockTransferListRowContext;
  }
): boolean {
  if (rawQuery.trim() === "") return true;

  const reference = formatStockTransferListReference(row, context.listContext);
  const itemDetails = stockTransferListItemDetailsFromRow(row);
  const { sourceName, destinationName } = stockTransferListPathFromRow(row);
  const createdBy = stockTransferCreatedByLabel(row);
  const qtyLabel = formatInventoryQtyForDisplay(row.qty);
  const haystack = [
    reference,
    itemDetails.title,
    itemDetails.meta,
    sourceName,
    destinationName,
    row.reason,
    createdBy,
    qtyLabel,
    row.qty,
    row.itemId,
    row.sourceFacilityId,
    row.destinationFacilityId,
    row.transferNumber,
    row.skuCode,
    row.brand,
    row.uom,
  ]
    .join(" ");

  return haystackMatchesListSearch(haystack, rawQuery);
}