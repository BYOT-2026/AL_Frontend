import { z } from "zod";

import {
  catalogSkuCreateRequestSchema,
  catalogSkuListResponseDtoSchema,
  catalogSkuResponseDtoSchema,
  catalogSkuUpdateRequestSchema,
  normalizeCatalogSku,
} from "@/lib/masters/catalog-sku-api.schema";
import { leadAndMockStatusSchema } from "@/lib/masters/master-record-status";
export const tempItemResponseDtoSchema = catalogSkuResponseDtoSchema.extend({
  is_stock_item: z.boolean(),
});

export type TempItemResponseDto = z.infer<typeof tempItemResponseDtoSchema>;

export type TempItem = ReturnType<typeof normalizeTempItem>;

export function normalizeTempItem(dto: TempItemResponseDto): {
  id: string;
  companyId: string;
  skuCode: string | null;
  skuName: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  brand: string | null;
  uom: string | null;
  hsn: string | null;
  gstRate: string | null;
  itemType: string | null;
  dlp: string | null;
  status: string | null;
  gstApplicability: string | null;
  taxabilityType: string | null;
  typeOfSupply: string | null;
  isStockItem: boolean;
  createdAt: string;
  updatedAt: string;
} {
  const base = normalizeCatalogSku(dto);
  return {
    ...base,
    isStockItem:
      dto.is_stock_item ??
      (base.typeOfSupply === "services" ? false : true),
  };
}

export const tempItemListResponseDtoSchema =
  catalogSkuListResponseDtoSchema.extend({
    items: z.array(tempItemResponseDtoSchema),
  });

export const listTempItemsQuerySchema = z.object({
  converted: z.boolean().optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListTempItemsQuery = z.infer<typeof listTempItemsQuerySchema>;

/** OpenAPI `TempItemCreateRequest`. */
export const tempItemCreateRequestSchema = catalogSkuCreateRequestSchema.extend({
  is_stock_item: z.boolean().optional().default(true),
});

export type TempItemCreateRequest = z.infer<typeof tempItemCreateRequestSchema>;

/** OpenAPI `TempItemUpdateRequest`. */
export const tempItemUpdateRequestSchema =
  catalogSkuUpdateRequestSchema.extend({
    is_stock_item: z.boolean().nullable().optional(),
    status: leadAndMockStatusSchema.nullable().optional(),
  });

export type TempItemUpdateRequest = z.infer<typeof tempItemUpdateRequestSchema>;