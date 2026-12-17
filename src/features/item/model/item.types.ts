import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import {
  catalogSkuCreateRequestSchema,
  catalogSkuListResponseDtoSchema,
  catalogSkuResponseDtoSchema,
  catalogSupplyTypeSchema,
  normalizeCatalogSku,
} from "@/lib/masters/catalog-sku-api.schema";
import { masterActiveDisabledStatusSchema } from "@/lib/masters/master-record-status";

export const itemStatusSchema = masterActiveDisabledStatusSchema;

/**
 * OpenAPI `ItemResponse` — catalog fields plus item-only columns.
 * `temp_item_id` / `is_stock_item` are optional on the wire when the API returns the shared list shape.
 */
export const itemResponseDtoSchema = catalogSkuResponseDtoSchema.extend({
  temp_item_id: apiIdSchema.nullable().optional(),
  is_stock_item: z.boolean().optional(),
});

export type ItemResponseDto = z.infer<typeof itemResponseDtoSchema>;

export type Item = {
  id: string;
  companyId: string;
  tempItemId: string | null;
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
  isStockItem: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export function normalizeItem(dto: ItemResponseDto): Item {
  const base = normalizeCatalogSku(dto);
  return {
    ...base,
    tempItemId: dto.temp_item_id ?? null,
    isStockItem: dto.is_stock_item ?? null,
  };
}

export const itemListResponseDtoSchema = catalogSkuListResponseDtoSchema.extend({
  items: z.array(itemResponseDtoSchema),
});

export const listItemsQuerySchema = z.object({
  status: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  item_type: z.string().trim().optional(),
  type_of_supply: catalogSupplyTypeSchema.optional(),
  is_stock_item: z.boolean().optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;

/** OpenAPI `ItemCreateRequest`. */
export const itemCreateRequestSchema = catalogSkuCreateRequestSchema.extend({
  temp_item_id: apiIdSchema.nullable().optional(),
  is_stock_item: z.boolean().optional().default(true),
});

export type ItemCreateRequest = z.infer<typeof itemCreateRequestSchema>;

/** OpenAPI `ItemUpdateRequest`. */
export const itemUpdateRequestSchema = catalogSkuCreateRequestSchema.partial().extend({
  status: itemStatusSchema.nullable().optional(),
  is_stock_item: z.boolean().nullable().optional(),
});

export type ItemUpdateRequest = z.infer<typeof itemUpdateRequestSchema>;