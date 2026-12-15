import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";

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
  const stockItems = items
    .filter((item) => item.isStockItem !== false)
    .map(itemToStockAdjustmentComboboxOption);

  if (stockItems.length === 0) return [];
  return [{ label: "Items", items: stockItems }];
}