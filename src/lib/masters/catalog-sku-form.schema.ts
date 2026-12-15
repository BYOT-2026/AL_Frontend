import { z } from "zod";

import { catalogItemTypeSchema } from "@/lib/masters/catalog-sku-api.schema";

const optionalMoneyInput = z
  .string()
  .trim()
  .max(20)
  .optional()
  .or(z.literal(""))
  .refine((value) => {
    const text = value ?? "";
    return text === "" || /^\d+(\.\d{1,2})?$/.test(text);
  }, {
    message: "Enter a valid amount",
  });

export const CATALOG_SKU_CODE_MAX_LENGTH = 50;

/** Shared SKU fields for items and temp-items (Mocks) — maps to `catalogSkuCreateRequestSchema`. */
export const catalogSkuFormSchema = z.object({
  skuName: z.string().trim().min(1, "SKU name is required").max(200),
  skuCode: z
    .string()
    .trim()
    .max(CATALOG_SKU_CODE_MAX_LENGTH)
    .optional()
    .or(z.literal("")),
  brand: z.string().trim().max(100).optional().or(z.literal("")),
  /** Required in UI only when `isStockItem` — see `superRefineStockCatalogFields`. */
  uom: z.string().trim().max(20).optional().or(z.literal("")),
  hsn: z.string().trim().max(20).optional().or(z.literal("")),
  gstRate: optionalMoneyInput,
  dlp: optionalMoneyInput,
  itemType: catalogItemTypeSchema.optional().or(z.literal("")),
  gstApplicability: z.string().trim().max(50).optional().or(z.literal("")),
  taxabilityType: z.string().trim().max(50).optional().or(z.literal("")),
});

export type CatalogSkuFormValues = z.infer<typeof catalogSkuFormSchema>;

export const CATALOG_SKU_FORM_DEFAULTS: CatalogSkuFormValues = {
  skuName: "",
  skuCode: "",
  brand: "",
  uom: "",
  hsn: "",
  gstRate: "",
  dlp: "",
  itemType: "",
  gstApplicability: "",
  taxabilityType: "",
};

export {
  catalogGstApplicabilitySchema,
  catalogItemTypeSchema,
  catalogTaxabilityTypeSchema,
};