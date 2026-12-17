import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { toCatalogItemKey } from "@/features/enquiry/model/enquiry-form.schema";
import {
  isActiveLeadOrMock,
  parseMasterActiveDisabledStatus,
} from "@/lib/masters/master-record-status";
import { resolveIsStockItemFromApi } from "@/lib/masters/catalog-sku-form-mappers";

function stockItemToOption(item: Item): ItemComboboxOption {
  return {
    id: toCatalogItemKey("item", item.id),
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

function tempItemToOption(item: TempItem): ItemComboboxOption {
  const maintainStock = resolveIsStockItemFromApi({
    isStockItem: item.isStockItem,
    typeOfSupply: item.typeOfSupply,
  });
  return {
    id: toCatalogItemKey("temp", item.id),
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup: item.itemType?.trim() || undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock,
  };
}

export function enquiryItemComboboxGroups(
  items: readonly Item[],
  tempItems: readonly TempItem[]
): ItemComboboxGroup[] {
  const stock = items
    .filter(
      (item) =>
        item.isStockItem !== false &&
        parseMasterActiveDisabledStatus(item.status) !== "disabled"
    )
    .map(stockItemToOption);

  const mocks = tempItems
    .filter((item) => isActiveLeadOrMock(item.status))
    .map(tempItemToOption);

  const groups: ItemComboboxGroup[] = [];
  if (stock.length > 0) groups.push({ label: "Items", items: stock });
  if (mocks.length > 0) groups.push({ label: "Mocks", items: mocks });
  return groups;
}

export function resolveEnquiryCatalogItemLabel(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): string {
  const key = catalogKey.trim();
  if (!key) return "";
  for (const group of groups) {
    const match = group.items.find((item) => item.id === key);
    if (match) return match.itemName;
  }
  return "";
}