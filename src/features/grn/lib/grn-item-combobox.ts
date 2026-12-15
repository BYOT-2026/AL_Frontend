import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

function itemToComboboxOption(item: Item): ItemComboboxOption {
  return {
    id: item.id,
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup:
      item.category?.trim() || item.itemType?.trim() || undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock: item.isStockItem !== false,
  };
}

export function grnItemComboboxGroups(items: Item[]): ItemComboboxGroup[] {
  const activeStockItems = grnEligibleStockItems(items).map(
    itemToComboboxOption
  );
  if (activeStockItems.length === 0) return [];
  return [{ label: "Items", items: activeStockItems }];
}

/** Active maintain-stock rows for GRN pickers and invoice auto-match. */
export function grnEligibleStockItems(items: readonly Item[]): Item[] {
  return items.filter(
    (item) =>
      item.isStockItem !== false &&
      parseMasterActiveDisabledStatus(item.status) !== "disabled"
  );
}