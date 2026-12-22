import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

export type PurchaseListItemCatalogLookup = ReadonlyMap<
  string,
  {
    skuName: string;
    skuCode: string | null;
    uom: string | null;
  }
>;

export function enrichPurchaseListItemFromCatalog(
  row: PurchaseListItem,
  catalogById: PurchaseListItemCatalogLookup
): PurchaseListItem {
  const itemId = row.itemId?.trim() ?? "";
  if (itemId === "") return row;

  const hasName = (row.itemName?.trim() ?? "") !== "";
  const hasCode = (row.itemCode?.trim() ?? "") !== "";
  const hasUom = row.uom.trim() !== "";
  if (hasName && hasCode && hasUom) return row;

  const catalog = catalogById.get(itemId);
  if (!catalog) return row;

  return {
    ...row,
    itemName: hasName ? row.itemName : catalog.skuName,
    itemCode: hasCode ? row.itemCode : catalog.skuCode,
    uom: hasUom ? row.uom : catalog.uom?.trim() || row.uom,
  };
}

export function enrichPurchaseListItemsFromCatalog(
  items: readonly PurchaseListItem[],
  catalogById: PurchaseListItemCatalogLookup
): PurchaseListItem[] {
  if (catalogById.size === 0) return [...items];
  return items.map((row) => enrichPurchaseListItemFromCatalog(row, catalogById));
}