import type { InventoryItem } from "@/features/inventory/model/inventory.types";

export type ItemCatalogStatusLookup = Map<string, string | null>;

export function buildItemCatalogStatusLookup(input: {
  catalogItems?: readonly { id: string; status: string | null }[];
  inventoryItems?: readonly InventoryItem[];
}): ItemCatalogStatusLookup {
  const map: ItemCatalogStatusLookup = new Map();
  for (const item of input.catalogItems ?? []) {
    map.set(item.id, item.status);
  }
  for (const item of input.inventoryItems ?? []) {
    if (map.has(item.itemId)) continue;
    map.set(item.itemId, item.status ?? null);
  }
  return map;
}

export function resolveItemCatalogStatus(
  lookup: ItemCatalogStatusLookup,
  itemId: string
): string | null {
  if (!itemId.trim()) return null;
  return lookup.get(itemId) ?? null;
}

/** List rows may omit item status on the API; prefer wire value, then catalog. */
export function resolveItemStatusForStockOpsListRow(
  itemId: string,
  apiItemStatus: string | null | undefined,
  lookup: ItemCatalogStatusLookup
): string | null {
  const fromApi = apiItemStatus?.trim();
  if (fromApi) return fromApi;
  return resolveItemCatalogStatus(lookup, itemId);
}