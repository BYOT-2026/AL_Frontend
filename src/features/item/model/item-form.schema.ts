import { z } from "zod";

import { itemStatusSchema } from "@/features/item/model/item.types";
import { catalogSkuFormSchema } from "@/lib/masters/catalog-sku-form.schema";
import { superRefineItemStockCatalogFields } from "@/lib/masters/catalog-stock-item-form";

export const itemFormSchema = catalogSkuFormSchema
  .extend({
    isStockItem: z.boolean(),
    status: itemStatusSchema.optional(),
    /** Set when creating an item from a mock; sent as `temp_item_id` on POST. */
    tempItemId: z.string().trim().optional().or(z.literal("")),
  })
  .superRefine(superRefineItemStockCatalogFields);

export type ItemFormValues = z.infer<typeof itemFormSchema>;

export const ITEM_FORM_DEFAULTS: ItemFormValues = {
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
  isStockItem: true,
  status: "active",
  tempItemId: "",
};