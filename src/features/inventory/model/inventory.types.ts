import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const inventoryFacilityResponseDtoSchema = z.object({
  facility_id: apiIdSchema,
  facility_name: z.string(),
  facility_kind: z.string(),
  on_hand: z.string(),
});

export const inventoryItemResponseDtoSchema = z.object({
  item_id: apiIdSchema,
  sku_code: z.string().nullable(),
  item_name: z.string(),
  brand: z.string().nullable(),
  uom: z.string().nullable(),
  status: z.string(),
  category: z.string().nullable(),
  facilities: z.array(inventoryFacilityResponseDtoSchema),
  total: z.string(),
});

export const inventoryListResponseDtoSchema = z.object({
  items: z.array(inventoryItemResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type InventoryFacility = {
  facilityId: string;
  facilityName: string;
  facilityKind: string;
  onHand: string;
};

export type InventoryItem = {
  itemId: string;
  skuCode: string | null;
  itemName: string;
  brand: string | null;
  uom: string | null;
  status: string | null;
  category: string | null;
  facilities: InventoryFacility[];
  total: string;
};

export function normalizeInventoryFacility(
  dto: z.infer<typeof inventoryFacilityResponseDtoSchema>
): InventoryFacility {
  return {
    facilityId: dto.facility_id,
    facilityName: dto.facility_name,
    facilityKind: dto.facility_kind,
    onHand: dto.on_hand,
  };
}

export function normalizeInventoryItem(
  dto: z.infer<typeof inventoryItemResponseDtoSchema>
): InventoryItem {
  return {
    itemId: dto.item_id,
    skuCode: dto.sku_code,
    itemName: dto.item_name,
    brand: dto.brand,
    uom: dto.uom,
    status: dto.status ?? null,
    category: dto.category ?? null,
    facilities: dto.facilities.map(normalizeInventoryFacility),
    total: dto.total,
  };
}

export const listInventoryQuerySchema = z.object({
  status: z.enum(["active", "disabled"]).optional(),
  q: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  category: z.string().trim().optional(),
  include_zero: z.boolean().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListInventoryQuery = z.infer<typeof listInventoryQuerySchema>;