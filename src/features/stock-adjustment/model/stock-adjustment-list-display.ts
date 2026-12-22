import {
  inventoryItemDetailsMetaLine,
  inventoryRowIdLabel,
} from "@/features/inventory/model/inventory-display";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";

/** @deprecated List rows include display fields from GET /stock_adjustments. */
export type StockAdjustmentListItemLookup = {
  itemName?: string | null;
  skuCode?: string | null;
  brand?: string | null;
  uom?: string | null;
  status?: string | null;
};

export function stockAdjustmentListItemDetailsFromRow(
  row: StockAdjustment
): { title: string; meta: string } {
  const name = row.itemName?.trim();
  if (!name) {
    return stockAdjustmentListItemDetails(row.itemId, null);
  }

  const inventoryRow: InventoryItem = {
    itemId: row.itemId,
    skuCode: row.skuCode,
    itemName: name,
    brand: row.brand,
    uom: row.uom,
    status: row.itemStatus,
    category: null,
    facilities: [],
    total: "0",
  };

  return {
    title: name,
    meta: inventoryItemDetailsMetaLine(inventoryRow),
  };
}

export function stockAdjustmentFacilityLabel(row: StockAdjustment): string {
  return row.facilityName?.trim() || row.facilityId;
}

export function stockAdjustmentCreatedByLabel(row: StockAdjustment): string {
  return row.createdByName?.trim() || "—";
}

export function stockAdjustmentListItemDetails(
  itemId: string,
  lookup?: StockAdjustmentListItemLookup | null
): { title: string; meta: string } {
  const name = lookup?.itemName?.trim();
  if (!name) {
    return {
      title: inventoryRowIdLabel({
        itemId,
        skuCode: lookup?.skuCode ?? null,
        itemName: itemId,
        brand: null,
        uom: null,
        status: null,
        category: null,
        facilities: [],
        total: "0",
      }),
      meta: "—",
    };
  }

  const row: InventoryItem = {
    itemId,
    skuCode: lookup?.skuCode ?? null,
    itemName: name,
    brand: lookup?.brand ?? null,
    uom: lookup?.uom ?? null,
    status: lookup?.status ?? null,
    category: null,
    facilities: [],
    total: "0",
  };

  return {
    title: name,
    meta: inventoryItemDetailsMetaLine(row),
  };
}