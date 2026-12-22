import type { InventoryItem } from "@/features/inventory/model/inventory.types";

/** Minimal stock catalog row for merging into inventory list display. */
export type StockCatalogRow = {
  id: string;
  skuCode: string | null;
  skuName: string;
  brand: string | null;
  uom: string | null;
  status: string | null;
  isStockItem: boolean | null;
};

export function stockCatalogRowToInventoryItem(
  item: StockCatalogRow
): InventoryItem {
  return {
    itemId: item.id,
    skuCode: item.skuCode,
    itemName: item.skuName,
    brand: item.brand,
    uom: item.uom,
    status: item.status,
    category: null,
    facilities: [],
    total: "0",
  };
}

/**
 * Inventory API rows plus stock catalog items missing from that response (0 on-hand).
 */
export function mergeInventoryWithStockCatalog(
  inventoryRows: readonly InventoryItem[],
  catalogRows: readonly StockCatalogRow[]
): InventoryItem[] {
  const byId = new Map(inventoryRows.map((row) => [row.itemId, row]));

  for (const catalog of catalogRows) {
    if (catalog.isStockItem === false) continue;
    const existing = byId.get(catalog.id);
    if (existing) {
      byId.set(catalog.id, {
        ...existing,
        /** Item master status wins when catalog row is present (inventory API often omits it). */
        status: catalog.status ?? existing.status,
      });
      continue;
    }
    byId.set(catalog.id, stockCatalogRowToInventoryItem(catalog));
  }

  return [...byId.values()].sort((a, b) =>
    a.itemName.localeCompare(b.itemName)
  );
}

export function mergedInventoryListTotal(
  inventoryTotal: number,
  catalogTotal: number,
  mergedPageLength: number
): number {
  if (inventoryTotal > 0) {
    return Math.max(inventoryTotal, mergedPageLength);
  }
  return catalogTotal > 0 ? catalogTotal : mergedPageLength;
}