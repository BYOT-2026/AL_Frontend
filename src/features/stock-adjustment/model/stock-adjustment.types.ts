import { z } from "zod";

import { pickStockAdjustmentReferenceWire } from "@/features/stock-adjustment/model/stock-adjustment-reference";
import { apiIdSchema } from "@/lib/api/id";
import { formatStockOpsDocumentId } from "@/lib/inventory/format-stock-ops-document-id";
import { pickItemStatusFromStockOpsListWire } from "@/lib/inventory/stock-ops-list-item-status";

export const stockAdjustmentTagWireSchema = z.string().trim().min(1).max(100);

export type StockAdjustmentTagWire = z.infer<typeof stockAdjustmentTagWireSchema>;

/** @deprecated Use {@link StockAdjustmentTagWire} — tags come from settings. */
export type StockAdjustmentDestination = string;

const qtyWireSchema = z
  .union([z.string(), z.number()])
  .transform((value) => (typeof value === "number" ? String(value) : value.trim()));

const nullableDisplayString = z.string().nullable().optional();

export const stockAdjustmentResponseDtoSchema = z
  .object({
    id: apiIdSchema,
    company_id: apiIdSchema,
    facility_id: apiIdSchema,
    item_id: apiIdSchema,
    qty_delta: z.string(),
    reason: z.string(),
    destination: z.string().nullable(),
    created_at: z.string(),
    created_by: apiIdSchema,
    adjustment_number: z.string().optional(),
    idempotency_key: z.string().optional(),
    reference: z.string().nullable().optional(),
    name: z.string().nullable().optional(),
    item_name: nullableDisplayString,
    sku_code: nullableDisplayString,
    brand: nullableDisplayString,
    uom: nullableDisplayString,
    facility_name: nullableDisplayString,
    created_by_name: nullableDisplayString,
    item_status: nullableDisplayString,
    /** Item master status when API uses `status` instead of `item_status`. */
    status: nullableDisplayString,
  })
  .passthrough();

export const stockAdjustmentListResponseDtoSchema = z.object({
  items: z.array(stockAdjustmentResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type StockAdjustment = {
  id: string;
  companyId: string;
  facilityId: string;
  itemId: string;
  qtyDelta: string;
  reason: string;
  destination: string | null;
  /** Server naming series (e.g. ADJ-001) when the API provides it. */
  reference: string | null;
  createdAt: string;
  createdBy: string;
  itemName: string | null;
  skuCode: string | null;
  brand: string | null;
  uom: string | null;
  facilityName: string | null;
  createdByName: string | null;
  itemStatus: string | null;
};

export function normalizeStockAdjustment(
  dto: z.infer<typeof stockAdjustmentResponseDtoSchema>
): StockAdjustment {
  const rawReference =
    dto.adjustment_number?.trim() ||
    dto.reference?.trim() ||
    dto.name?.trim() ||
    pickStockAdjustmentReferenceWire(dto);
  const reference =
    rawReference ? formatStockOpsDocumentId(rawReference) : null;

  return {
    id: dto.id,
    companyId: dto.company_id,
    facilityId: dto.facility_id,
    itemId: dto.item_id,
    qtyDelta: dto.qty_delta,
    reason: dto.reason,
    destination: dto.destination,
    reference,
    createdAt: dto.created_at,
    createdBy: dto.created_by,
    itemName: dto.item_name?.trim() ? dto.item_name.trim() : null,
    skuCode: dto.sku_code ?? null,
    brand: dto.brand ?? null,
    uom: dto.uom ?? null,
    facilityName: dto.facility_name?.trim() ? dto.facility_name.trim() : null,
    createdByName: dto.created_by_name?.trim() ? dto.created_by_name.trim() : null,
    itemStatus: pickItemStatusFromStockOpsListWire(
      dto as Record<string, unknown>
    ),
  };
}

export const listStockAdjustmentsQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListStockAdjustmentsQuery = z.infer<
  typeof listStockAdjustmentsQuerySchema
>;

/** OpenAPI `StockAdjustmentCreateRequest` */
export const stockAdjustmentCreateRequestSchema = z.object({
  facility_id: apiIdSchema,
  item_id: apiIdSchema,
  qty_delta: qtyWireSchema,
  reason: z.string().trim().min(1).max(200),
  destination: z
    .union([stockAdjustmentTagWireSchema, z.null()])
    .optional(),
  idempotency_key: z.string().trim().min(1).max(120),
});

export type StockAdjustmentCreateRequest = z.infer<
  typeof stockAdjustmentCreateRequestSchema
>;