import {
  stockAdjustmentCreatedByLabel,
  stockAdjustmentFacilityLabel,
  stockAdjustmentListItemDetailsFromRow,
} from "@/features/stock-adjustment/model/stock-adjustment-list-display";
import { formatStockAdjustmentListReference } from "@/features/stock-adjustment/model/stock-adjustment-reference";
import type { StockAdjustmentListRowContext } from "@/features/stock-adjustment/model/stock-adjustment-reference";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";
import { formatSignedInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { formatAdjustmentTagForDisplay } from "@/lib/settings/adjustment-tag-setting";

export function stockAdjustmentMatchesSearch(
  row: StockAdjustment,
  rawQuery: string,
  context: {
    listContext: StockAdjustmentListRowContext;
  }
): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (query === "") return true;

  const reference = formatStockAdjustmentListReference(
    row,
    context.listContext
  );
  const itemDetails = stockAdjustmentListItemDetailsFromRow(row);
  const facilityName = stockAdjustmentFacilityLabel(row);
  const tag =
    row.destination?.trim() ?
      formatAdjustmentTagForDisplay(row.destination)
    : "";
  const createdBy = stockAdjustmentCreatedByLabel(row);
  const delta = formatSignedInventoryQtyForDisplay(row.qtyDelta);
  const haystack = [
    reference,
    itemDetails.title,
    itemDetails.meta,
    facilityName,
    tag,
    row.reason,
    createdBy,
    delta,
    row.qtyDelta,
    row.itemId,
    row.facilityId,
    row.skuCode,
    row.brand,
    row.uom,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}