import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { Item } from "@/features/item/model/item.types";

function itemToPurchaseListComboboxOption(item: Item): ItemComboboxOption {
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

export function purchaseListItemComboboxGroups(
  items: Item[]
): ItemComboboxGroup[] {
  const stockItems = items
    .filter((item) => item.isStockItem !== false)
    .map(itemToPurchaseListComboboxOption);

  if (stockItems.length === 0) return [];
  return [{ label: "Items", items: stockItems }];
}

function purchaseListRowMissingItemIdentity(
  row: Pick<
    { itemId: string | null; itemCode: string | null; itemName: string | null },
    "itemId" | "itemCode" | "itemName"
  >
): boolean {
  const itemId = row.itemId?.trim() ?? "";
  const code = row.itemCode?.trim() ?? "";
  const name = row.itemName?.trim() ?? "";
  return itemId === "" || (code === "" && name === "");
}

export function purchaseListRowNeedsItemPicker(row: {
  sourceType: string;
  itemId: string | null;
  itemCode: string | null;
  itemName: string | null;
}): boolean {
  const manual = row.sourceType.trim().toLowerCase() === "manual";
  return manual && purchaseListRowMissingItemIdentity(row);
}