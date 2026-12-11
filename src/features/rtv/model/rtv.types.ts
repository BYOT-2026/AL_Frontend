import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const rtvResponseDtoSchema = z.object({
  id: apiIdSchema,
  item_id: apiIdSchema,
  qty: z.string(),
  facility_id: apiIdSchema,
  stock_adjustment_id: apiIdSchema,
  reason: z.string(),
  status: z.string(),
  created_at: z.string(),
});

export const rtvListResponseDtoSchema = z.object({
  items: z.array(rtvResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type RtvRecord = {
  id: string;
  itemId: string;
  qty: string;
  facilityId: string;
  stockAdjustmentId: string;
  reason: string;
  status: string;
  createdAt: string;
};

export function normalizeRtv(
  dto: z.infer<typeof rtvResponseDtoSchema>
): RtvRecord {
  return {
    id: dto.id,
    itemId: dto.item_id,
    qty: dto.qty,
    facilityId: dto.facility_id,
    stockAdjustmentId: dto.stock_adjustment_id,
    reason: dto.reason,
    status: dto.status,
    createdAt: dto.created_at,
  };
}

export const listRtvQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListRtvQuery = z.infer<typeof listRtvQuerySchema>;