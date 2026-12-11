import { catalogItemTypeSchema } from "@/lib/masters/catalog-sku-api.schema";
import { resolveIsStockItemFromApi } from "@/lib/masters/catalog-sku-form-mappers";

/** `item_type` — product vs accessory (form label: Goods type). */
export function formatCatalogGoodsTypeForList(
  itemType: string | null | undefined
): string {
  if (itemType == null || itemType.trim() === "") return "—";
  const parsed = catalogItemTypeSchema.safeParse(itemType.trim());
  if (!parsed.success) return itemType.trim();
  return parsed.data === "product" ? "Product" : "Accessory";
}

export function formatCatalogMaintainStockForList(record: {
  isStockItem: boolean | null;
  typeOfSupply: string | null;
}): string {
  if (record.isStockItem == null && record.typeOfSupply == null) {
    return "—";
  }
  return resolveIsStockItemFromApi({
    isStockItem: record.isStockItem,
    typeOfSupply: record.typeOfSupply,
  })
    ? "Yes"
    : "No";
}