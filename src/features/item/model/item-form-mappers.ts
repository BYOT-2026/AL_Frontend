import type { ItemFormValues } from "@/features/item/model/item-form.schema";
import {
  itemCreateRequestSchema,
  itemUpdateRequestSchema,
  type Item,
  type ItemCreateRequest,
  type ItemUpdateRequest,
} from "@/features/item/model/item.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import {
  catalogSkuFormToWire,
  catalogSkuFromRecord,
  catalogStockFieldsToWire,
  resolveIsStockItemFromApi,
} from "@/lib/masters/catalog-sku-form-mappers";
import { catalogSkuFormValuesForWire } from "@/lib/masters/catalog-stock-item-form";

export function itemToFormValues(item: Item): ItemFormValues {
  return {
    ...catalogSkuFromRecord({
      skuName: item.skuName,
      skuCode: item.skuCode,
      description: item.description,
      imageUrl: item.imageUrl,
      brand: item.brand,
      uom: item.uom,
      hsn: item.hsn,
      gstRate: item.gstRate,
      dlp: item.dlp,
      itemType: item.itemType,
      gstApplicability: item.gstApplicability,
      taxabilityType: item.taxabilityType,
    }),
    isStockItem: resolveIsStockItemFromApi({
      isStockItem: item.isStockItem,
      typeOfSupply: item.typeOfSupply,
    }),
    status: parseMasterActiveDisabledStatus(item.status),
  };
}

export function toItemCreateRequest(values: ItemFormValues): ItemCreateRequest {
  const wireSku = catalogSkuFormToWire(
    catalogSkuFormValuesForWire(values, values.isStockItem)
  );
  const tempItemId = values.tempItemId?.trim() ?? "";
  return itemCreateRequestSchema.parse({
    ...wireSku,
    ...catalogStockFieldsToWire(values.isStockItem),
    ...(tempItemId ? { temp_item_id: tempItemId } : {}),
  });
}

export function toItemUpdateRequest(values: ItemFormValues): ItemUpdateRequest {
  const wireSku = catalogSkuFormToWire(
    catalogSkuFormValuesForWire(values, values.isStockItem)
  );
  return itemUpdateRequestSchema.parse({
    ...wireSku,
    ...catalogStockFieldsToWire(values.isStockItem),
    status: values.status,
  });
}