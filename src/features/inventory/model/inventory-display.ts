import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { formatBrandForDisplay } from "@/lib/masters/brand/brand-name";

export { formatInventoryQtyForDisplay };

/** Part number when present, otherwise a short item id. */
export function inventoryRowIdLabel(item: InventoryItem): string {
  if (item.skuCode?.trim()) return item.skuCode.trim();
  const compact = item.itemId.replace(/-/g, "");
  return compact.slice(0, 8).toUpperCase();
}

/** Secondary line under item name (part number • brand • units). */
export function inventoryItemDetailsMetaLine(item: InventoryItem): string {
  const partNumber = inventoryRowIdLabel(item);
  const brand = item.brand?.trim()
    ? formatBrandForDisplay(item.brand)
    : null;
  const uom = item.uom?.trim() ? item.uom.trim() : null;
  return [partNumber, brand, uom].filter(Boolean).join(" • ");
}