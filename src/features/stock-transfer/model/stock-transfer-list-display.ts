import {
  inventoryItemDetailsMetaLine,
  inventoryRowIdLabel,
} from "@/features/inventory/model/inventory-display";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { StockTransfer } from "@/features/stock-transfer/model/stock-transfer.types";

/** @deprecated List rows include display fields from GET /transfers. */
export type StockTransferListItemLookup = {
  itemName: string;
  skuCode: string | null;
  brand: string | null;
  uom: string | null;
  status?: string | null;
};

export function resolveStockTransferFacilityName(
  facilityId: string,
  facilityName: string | null | undefined
): string {
  return facilityName?.trim() || facilityId;
}

export function stockTransferListPathFromRow(
  row: StockTransfer
): { sourceName: string; destinationName: string; title: string } {
  const sourceName = resolveStockTransferFacilityName(
    row.sourceFacilityId,
    row.sourceFacilityName
  );
  const destinationName = resolveStockTransferFacilityName(
    row.destinationFacilityId,
    row.destinationFacilityName
  );
  return {
    sourceName,
    destinationName,
    title: `${sourceName} → ${destinationName}`,
  };
}

export function stockTransferListPath(
  sourceFacilityId: string,
  destinationFacilityId: string,
  facilityNameById?: Record<string, string>
): { sourceName: string; destinationName: string; title: string } {
  const sourceName = resolveStockTransferFacilityName(
    sourceFacilityId,
    facilityNameById?.[sourceFacilityId]
  );
  const destinationName = resolveStockTransferFacilityName(
    destinationFacilityId,
    facilityNameById?.[destinationFacilityId]
  );
  return {
    sourceName,
    destinationName,
    title: `${sourceName} → ${destinationName}`,
  };
}

function stockTransferRowToInventoryItem(
  itemId: string,
  lookup: StockTransferListItemLookup
): InventoryItem {
  return {
    itemId,
    skuCode: lookup.skuCode,
    itemName: lookup.itemName,
    brand: lookup.brand,
    uom: lookup.uom,
    status: lookup.status ?? null,
    category: null,
    facilities: [],
    total: "0",
  };
}

export function stockTransferListItemDetailsFromRow(
  row: StockTransfer
): { title: string; meta: string } {
  const name = row.itemName?.trim();
  if (!name) {
    return stockTransferListItemDetails(row.itemId, {
      itemName: row.itemId,
      skuCode: row.skuCode,
      brand: row.brand,
      uom: row.uom,
      status: row.itemStatus,
    });
  }

  return {
    title: name,
    meta: inventoryItemDetailsMetaLine(
      stockTransferRowToInventoryItem(row.itemId, {
        itemName: name,
        skuCode: row.skuCode,
        brand: row.brand,
        uom: row.uom,
        status: row.itemStatus,
      })
    ),
  };
}

export function stockTransferCreatedByLabel(row: StockTransfer): string {
  return row.createdByName?.trim() || "—";
}

export function stockTransferListItemDetails(
  itemId: string,
  lookup?: StockTransferListItemLookup
): { title: string; meta: string } {
  const name = lookup?.itemName?.trim();
  if (!name || !lookup) {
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

  return {
    title: name,
    meta: inventoryItemDetailsMetaLine(
      stockTransferRowToInventoryItem(itemId, {
        itemName: name,
        skuCode: lookup.skuCode,
        brand: lookup.brand,
        uom: lookup.uom,
        status: lookup.status,
      })
    ),
  };
}