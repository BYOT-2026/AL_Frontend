import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const wastageResponseDtoSchema = z.object({
  id: apiIdSchema,
  item_id: apiIdSchema,
  qty: z.string(),
  facility_id: apiIdSchema,
  stock_adjustment_id: apiIdSchema,
  reason: z.string(),
  dlp_snapshot: z.string().nullable(),
  created_at: z.string(),
});

export const wastageListResponseDtoSchema = z.object({
  items: z.array(wastageResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type WastageRecord = {
  id: string;
  itemId: string;
  qty: string;
  facilityId: string;
  stockAdjustmentId: string;
  reason: string;
  dlpSnapshot: string | null;
  createdAt: string;
};

export function normalizeWastage(
  dto: z.infer<typeof wastageResponseDtoSchema>
): WastageRecord {
  return {
    id: dto.id,
    itemId: dto.item_id,
    qty: dto.qty,
    facilityId: dto.facility_id,
    stockAdjustmentId: dto.stock_adjustment_id,
    reason: dto.reason,
    dlpSnapshot: dto.dlp_snapshot,
    createdAt: dto.created_at,
  };
}

export const listWastageQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListWastageQuery = z.infer<typeof listWastageQuerySchema>;