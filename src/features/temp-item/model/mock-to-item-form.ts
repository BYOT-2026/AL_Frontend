import type { ItemFormValues } from "@/features/item/model/item-form.schema";
import {
  catalogSkuFromRecord,
  resolveIsStockItemFromApi,
} from "@/lib/masters/catalog-sku-form-mappers";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";

export function mockToItemFormValues(mock: TempItem): ItemFormValues {
  return {
    ...catalogSkuFromRecord({
      skuName: mock.skuName,
      skuCode: mock.skuCode,
      description: mock.description,
      imageUrl: mock.imageUrl,
      brand: mock.brand,
      uom: mock.uom,
      hsn: mock.hsn,
      gstRate: mock.gstRate,
      dlp: mock.dlp,
      itemType: mock.itemType,
      gstApplicability: mock.gstApplicability,
      taxabilityType: mock.taxabilityType,
    }),
    isStockItem: resolveIsStockItemFromApi({
      isStockItem: mock.isStockItem,
      typeOfSupply: mock.typeOfSupply,
    }),
    status: "active",
    tempItemId: mock.id,
  };
}