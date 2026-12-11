import type { PriceListRow } from "@/components/erp/price-list-drawer";
import type { Item } from "@/features/item/model/item.types";

export function itemToPriceListRow(item: Item): PriceListRow {
  return {
    id: item.id,
    itemName: item.skuName,
    partNumber: item.skuCode?.trim() ? item.skuCode : "—",
    brand: item.brand?.trim() ? item.brand.trim() : null,
    uom: item.uom?.trim() ? item.uom : "—",
    dlpLabel: item.dlp?.trim() ? item.dlp : "—",
  };
}