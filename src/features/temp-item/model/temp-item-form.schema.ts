import { z } from "zod";

import {
  catalogSkuFormSchema,
  CATALOG_SKU_FORM_DEFAULTS,
} from "@/lib/masters/catalog-sku-form.schema";
import { superRefineStockCatalogFields } from "@/lib/masters/catalog-stock-item-form";

export const tempItemFormSchema = catalogSkuFormSchema
  .extend({
    isStockItem: z.boolean(),
  })
  .superRefine(superRefineStockCatalogFields);

export type TempItemFormValues = z.infer<typeof tempItemFormSchema>;

export const TEMP_ITEM_FORM_DEFAULTS: TempItemFormValues = {
  ...CATALOG_SKU_FORM_DEFAULTS,
  isStockItem: true,
};
