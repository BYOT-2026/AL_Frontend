import type { InventoryItem } from "@/features/inventory/model/inventory.types";

export type InventoryOnHandLookup = Map<string, Map<string, string>>;

export function buildInventoryOnHandLookup(
  items: InventoryItem[]
): InventoryOnHandLookup {
  const byItem = new Map<string, Map<string, string>>();
  for (const item of items) {
    const byFacility = new Map<string, string>();
    for (const facility of item.facilities) {
      byFacility.set(facility.facilityId, facility.onHand);
    }
    byItem.set(item.itemId, byFacility);
  }
  return byItem;
}

export function resolveOnHandQty(
  lookup: InventoryOnHandLookup,
  itemId: string,
  facilityId: string
): string | null {
  if (!itemId || !facilityId) return null;
  const byFacility = lookup.get(itemId);
  if (!byFacility) return null;
  return byFacility.get(facilityId) ?? null;
}