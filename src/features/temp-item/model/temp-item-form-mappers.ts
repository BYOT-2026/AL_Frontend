import type { TempItemFormValues } from "@/features/temp-item/model/temp-item-form.schema";
import {
  tempItemCreateRequestSchema,
  tempItemUpdateRequestSchema,
  type TempItem,
  type TempItemCreateRequest,
  type TempItemUpdateRequest,
} from "@/features/temp-item/model/temp-item.types";
import {
  catalogSkuFormToWire,
  catalogSkuFromRecord,
  catalogStockFieldsToWire,
  resolveIsStockItemFromApi,
} from "@/lib/masters/catalog-sku-form-mappers";
import { catalogSkuFormValuesForWire } from "@/lib/masters/catalog-stock-item-form";

export function tempItemToFormValues(tempItem: TempItem): TempItemFormValues {
  return {
    ...catalogSkuFromRecord({
      skuName: tempItem.skuName,
      skuCode: tempItem.skuCode,
      description: tempItem.description,
      imageUrl: tempItem.imageUrl,
      brand: tempItem.brand,
      uom: tempItem.uom,
      hsn: tempItem.hsn,
      gstRate: tempItem.gstRate,
      dlp: tempItem.dlp,
      itemType: tempItem.itemType,
      gstApplicability: tempItem.gstApplicability,
      taxabilityType: tempItem.taxabilityType,
    }),
    isStockItem: resolveIsStockItemFromApi({
      isStockItem: tempItem.isStockItem,
      typeOfSupply: tempItem.typeOfSupply,
    }),
  };
}

export function toTempItemCreateRequest(
  values: TempItemFormValues
): TempItemCreateRequest {
  const wireSku = catalogSkuFormToWire(
    catalogSkuFormValuesForWire(values, values.isStockItem)
  );
  return tempItemCreateRequestSchema.parse({
    ...wireSku,
    ...catalogStockFieldsToWire(values.isStockItem),
  });
}

export function toTempItemUpdateRequest(
  values: TempItemFormValues
): TempItemUpdateRequest {
  const wireSku = catalogSkuFormToWire(
    catalogSkuFormValuesForWire(values, values.isStockItem)
  );
  return tempItemUpdateRequestSchema.parse({
    ...wireSku,
    ...catalogStockFieldsToWire(values.isStockItem),
  });
}