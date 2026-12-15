import { z } from "zod";

import { pickStockTransferReferenceWire } from "@/features/stock-transfer/model/stock-transfer-reference";
import { apiIdSchema } from "@/lib/api/id";
import { formatStockOpsDocumentId } from "@/lib/inventory/format-stock-ops-document-id";
import { pickItemStatusFromStockOpsListWire } from "@/lib/inventory/stock-ops-list-item-status";

const nullableDisplayString = z.string().nullable().optional();

export const stockTransferResponseDtoSchema = z
  .object({
    id: apiIdSchema,
    company_id: apiIdSchema,
    transfer_number: z.string().optional(),
    source_facility_id: apiIdSchema,
    destination_facility_id: apiIdSchema,
    item_id: apiIdSchema,
    qty: z.string(),
    reason: z.string(),
    idempotency_key: z.string().optional(),
    created_at: z.string(),
    created_by: apiIdSchema,
    item_name: nullableDisplayString,
    sku_code: nullableDisplayString,
    brand: nullableDisplayString,
    uom: nullableDisplayString,
    source_facility_name: nullableDisplayString,
    destination_facility_name: nullableDisplayString,
    created_by_name: nullableDisplayString,
    item_status: nullableDisplayString,
    status: nullableDisplayString,
  })
  .passthrough();

export const stockTransferListResponseDtoSchema = z.object({
  items: z.array(stockTransferResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type StockTransfer = {
  id: string;
  companyId: string;
  sourceFacilityId: string;
  destinationFacilityId: string;
  itemId: string;
  qty: string;
  reason: string;
  transferNumber: string;
  createdAt: string;
  createdBy: string;
  itemName: string | null;
  skuCode: string | null;
  brand: string | null;
  uom: string | null;
  sourceFacilityName: string | null;
  destinationFacilityName: string | null;
  createdByName: string | null;
  itemStatus: string | null;
};

export function normalizeStockTransfer(
  dto: z.infer<typeof stockTransferResponseDtoSchema>
): StockTransfer {
  const rawTransferNumber =
    dto.transfer_number?.trim() || pickStockTransferReferenceWire(dto) || "";
  const transferNumber =
    rawTransferNumber ? formatStockOpsDocumentId(rawTransferNumber) : "";

  return {
    id: dto.id,
    companyId: dto.company_id,
    sourceFacilityId: dto.source_facility_id,
    destinationFacilityId: dto.destination_facility_id,
    itemId: dto.item_id,
    qty: dto.qty,
    reason: dto.reason,
    transferNumber,
    createdAt: dto.created_at,
    createdBy: dto.created_by,
    itemName: dto.item_name?.trim() ? dto.item_name.trim() : null,
    skuCode: dto.sku_code ?? null,
    brand: dto.brand ?? null,
    uom: dto.uom ?? null,
    sourceFacilityName: dto.source_facility_name?.trim()
      ? dto.source_facility_name.trim()
      : null,
    destinationFacilityName: dto.destination_facility_name?.trim()
      ? dto.destination_facility_name.trim()
      : null,
    createdByName: dto.created_by_name?.trim() ? dto.created_by_name.trim() : null,
    itemStatus: pickItemStatusFromStockOpsListWire(
      dto as Record<string, unknown>
    ),
  };
}

export const listStockTransfersQuerySchema = z.object({
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListStockTransfersQuery = z.infer<typeof listStockTransfersQuerySchema>;

const qtyWireSchema = z
  .union([z.string(), z.number()])
  .transform((value) => (typeof value === "number" ? String(value) : value.trim()));

/** OpenAPI `TransferCreateRequest` */
export const stockTransferCreateRequestSchema = z.object({
  source_facility_id: apiIdSchema,
  destination_facility_id: apiIdSchema,
  item_id: apiIdSchema,
  qty: qtyWireSchema,
  reason: z.string().trim().min(1).max(200),
  idempotency_key: z.string().trim().min(1).max(120),
});

export type StockTransferCreateRequest = z.infer<
  typeof stockTransferCreateRequestSchema
>;