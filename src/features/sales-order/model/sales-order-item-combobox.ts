import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { resolveIsStockItemFromApi } from "@/lib/masters/catalog-sku-form-mappers";

function itemToComboboxOption(item: Item): ItemComboboxOption {
  return {
    id: item.id,
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup: item.itemType?.trim() || undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock: resolveIsStockItemFromApi({
      isStockItem: item.isStockItem,
      typeOfSupply: item.typeOfSupply,
    }),
  };
}

export function salesOrderItemComboboxGroups(
  items: readonly Item[]
): ItemComboboxGroup[] {
  const options = items
    .filter(
      (item) => parseMasterActiveDisabledStatus(item.status) !== "disabled"
    )
    .map(itemToComboboxOption);
  return options.length === 0 ? [] : [{ label: "Items", items: options }];
}
