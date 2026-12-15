import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

export function itemToStockAdjustmentComboboxOption(item: Item): ItemComboboxOption {
  return {
    id: item.id,
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup:
      item.category?.trim() ||
      item.itemType?.trim() ||
      undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock: item.isStockItem !== false,
  };
}

/** Grouped stock items for `ItemCombobox` (matches ERP item picker pattern). */
export function stockAdjustmentItemComboboxGroups(
  items: Item[]
): ItemComboboxGroup[] {
  const stockItems = items.filter((item) => item.isStockItem !== false);
  const activeItems = stockItems
    .filter(
      (item) => parseMasterActiveDisabledStatus(item.status) !== "disabled"
    )
    .map(itemToStockAdjustmentComboboxOption);
  const disabledItems = stockItems
    .filter(
      (item) => parseMasterActiveDisabledStatus(item.status) === "disabled"
    )
    .map(itemToStockAdjustmentComboboxOption);

  const groups: ItemComboboxGroup[] = [];
  if (activeItems.length > 0) {
    groups.push({ label: "Items", items: activeItems });
  }
  if (disabledItems.length > 0) {
    groups.push({ label: "Disabled", items: disabledItems });
  }
  return groups;
}