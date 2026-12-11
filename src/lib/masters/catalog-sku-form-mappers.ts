import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";
import { brandNameToWire } from "@/lib/masters/brand/brand-name";
import { catalogMoneyToWire } from "@/lib/masters/format-catalog-money";
import {
  catalogGstApplicabilitySchema,
  catalogItemTypeSchema,
  catalogTaxabilityTypeSchema,
} from "@/lib/masters/catalog-sku-api.schema";

export function emptyCatalogFieldToNull(
  value: string | undefined
): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export function catalogItemTypeToWire(
  value: CatalogSkuFormValues["itemType"]
): "accessory" | "product" | null {
  if (!value) return null;
  const parsed = catalogItemTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/**
 * Maintain stock drives both API fields:
 * checked → stock item, goods; unchecked → not a stock item, services.
 * OpenAPI enum is `services` (plural).
 */
export function typeOfSupplyFromIsStockItem(
  isStockItem: boolean
): "goods" | "services" {
  return isStockItem ? "goods" : "services";
}

export function catalogStockFieldsToWire(isStockItem: boolean): {
  is_stock_item: boolean;
  type_of_supply: "goods" | "services";
} {
  return {
    is_stock_item: isStockItem,
    type_of_supply: typeOfSupplyFromIsStockItem(isStockItem),
  };
}

export function resolveIsStockItemFromApi(record: {
  isStockItem: boolean | null;
  typeOfSupply: string | null;
}): boolean {
  if (record.isStockItem != null) return record.isStockItem;
  if (record.typeOfSupply === "services") return false;
  return true;
}

export function catalogGstApplicabilityToWire(
  value: CatalogSkuFormValues["gstApplicability"]
): "applicable" | "not applicable" | null {
  if (!value) return null;
  const parsed = catalogGstApplicabilitySchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function catalogTaxabilityTypeToWire(
  value: CatalogSkuFormValues["taxabilityType"]
): "taxable" | "non-taxable" | null {
  if (!value) return null;
  const parsed = catalogTaxabilityTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export type CatalogSkuWireFields = {
  sku_name: string;
  sku_code: string | null;
  brand: string | null;
  uom: string | null;
  hsn: string | null;
  gst_rate: string | null;
  dlp: string | null;
  item_type: "accessory" | "product" | null;
  gst_applicability: "applicable" | "not applicable" | null;
  taxability_type: "taxable" | "non-taxable" | null;
};

/** Form/display values → API request body (wire shapes). */
export function catalogSkuFormToWire(
  values: CatalogSkuFormValues
): CatalogSkuWireFields {
  return {
    sku_name: values.skuName.trim(),
    sku_code: emptyCatalogFieldToNull(values.skuCode),
    brand: brandNameToWire(values.brand),
    uom: emptyCatalogFieldToNull(values.uom),
    hsn: emptyCatalogFieldToNull(values.hsn),
    gst_rate: catalogMoneyToWire(values.gstRate),
    dlp: catalogMoneyToWire(values.dlp),
    item_type: catalogItemTypeToWire(values.itemType),
    gst_applicability: catalogGstApplicabilityToWire(values.gstApplicability),
    taxability_type: catalogTaxabilityTypeToWire(values.taxabilityType),
  };
}

export function catalogSkuFromRecord(record: {
  skuName: string;
  skuCode: string | null;
  brand: string | null;
  uom: string | null;
  hsn: string | null;
  gstRate: string | null;
  dlp: string | null;
  itemType: string | null;
  gstApplicability: string | null;
  taxabilityType: string | null;
}): CatalogSkuFormValues {
  const itemType =
    record.itemType === "accessory" || record.itemType === "product"
      ? record.itemType
      : "";
  const gstApplicabilityParsed = catalogGstApplicabilitySchema.safeParse(
    record.gstApplicability
  );
  const taxabilityTypeParsed = catalogTaxabilityTypeSchema.safeParse(
    record.taxabilityType
  );
  return {
    skuName: record.skuName,
    skuCode: record.skuCode ?? "",
    brand: brandNameToWire(record.brand ?? "") ?? "",
    uom: record.uom ?? "",
    hsn: record.hsn ?? "",
    gstRate: record.gstRate ?? "",
    dlp: record.dlp ?? "",
    itemType,
    gstApplicability: gstApplicabilityParsed.success
      ? gstApplicabilityParsed.data
      : "",
    taxabilityType: taxabilityTypeParsed.success
      ? taxabilityTypeParsed.data
      : "",
  };
}