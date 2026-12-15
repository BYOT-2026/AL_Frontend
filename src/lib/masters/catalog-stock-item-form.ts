import type { RefinementCtx } from "zod";
import { z } from "zod";

import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";
import { catalogItemTypeSchema } from "@/lib/masters/catalog-sku-api.schema";

export type CatalogFormWithStockFlag = CatalogSkuFormValues & {
  isStockItem: boolean;
};

function requireNonEmptyField(
  value: string | undefined,
  path: keyof CatalogSkuFormValues,
  message: string,
  ctx: RefinementCtx
): void {
  if (!(value ?? "").trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message,
      path: [path],
    });
  }
}

/** Mocks: stock items need units + goods type; services omit catalog stock fields. */
export function superRefineStockCatalogFields(
  data: CatalogFormWithStockFlag,
  ctx: RefinementCtx
): void {
  if (!data.isStockItem) return;
  requireNonEmptyField(data.uom, "uom", "Units is required", ctx);
  if (!catalogItemTypeSchema.safeParse(data.itemType).success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Goods type is required",
      path: ["itemType"],
    });
  }
}

/** Items: services still need HSN + GST rate; stock items need full catalog fields too. */
export function superRefineItemStockCatalogFields(
  data: CatalogFormWithStockFlag,
  ctx: RefinementCtx
): void {
  if (data.isStockItem) {
    requireNonEmptyField(data.uom, "uom", "Units is required", ctx);
    if (!catalogItemTypeSchema.safeParse(data.itemType).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Goods type is required",
        path: ["itemType"],
      });
    }
    requireNonEmptyField(data.brand, "brand", "Brand is required", ctx);
    requireNonEmptyField(
      data.skuCode,
      "skuCode",
      "Part number is required",
      ctx
    );
  }

  requireNonEmptyField(data.hsn, "hsn", "HSN is required", ctx);
  requireNonEmptyField(
    data.gstApplicability,
    "gstApplicability",
    "GST applicability is required",
    ctx
  );
  requireNonEmptyField(
    data.taxabilityType,
    "taxabilityType",
    "Taxability type is required",
    ctx
  );
  requireNonEmptyField(data.gstRate, "gstRate", "GST rate is required", ctx);
}

export function clearNonStockCatalogFields(
  values: CatalogSkuFormValues
): CatalogSkuFormValues {
  return {
    ...values,
    brand: "",
    skuCode: "",
    uom: "",
    itemType: "",
    dlp: "",
  };
}

export function catalogSkuFormValuesForWire(
  values: CatalogSkuFormValues,
  isStockItem: boolean
): CatalogSkuFormValues {
  return isStockItem ? values : clearNonStockCatalogFields(values);
}