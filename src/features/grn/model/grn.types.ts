import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const grnStatusSchema = z.enum([
  "draft",
  "submitted",
  "amended",
  "cancelled",
]);

export type GrnStatus = z.infer<typeof grnStatusSchema>;

export const grnLineRequestSchema = z.object({
  item_id: apiIdSchema,
  facility_id: apiIdSchema,
  qty: z.union([z.number(), z.string()]),
});

export type GrnLineRequestDto = z.infer<typeof grnLineRequestSchema>;

export const grnLineDetailResponseSchema = z.object({
  line_no: z.number(),
  item_id: apiIdSchema,
  qty: z.string(),
  facility_id: apiIdSchema,
  revision_no: z.number(),
  item_name: z.string().nullable(),
  sku_code: z.string().nullable(),
  brand: z.string().nullable(),
  uom: z.string().nullable(),
  facility_name: z.string().nullable(),
});

export const grnRevisionDetailResponseSchema = z.object({
  id: apiIdSchema,
  revision_no: z.number(),
  reason: z.string().nullable(),
  created_at: z.string(),
  created_by: z.string().nullable(),
  created_by_name: z.string().nullable(),
});

export const grnDetailResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  grn_number: z.string(),
  supplier_id: z.string().nullable(),
  invoice_number: z.string().nullable(),
  invoice_date: z.string().nullable(),
  status: z.string(),
  revision_no: z.number(),
  submitted_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  lines: z.array(grnLineDetailResponseSchema),
  revisions: z.array(grnRevisionDetailResponseSchema),
  supplier_name: z.string().nullable(),
  created_by_name: z.string().nullable(),
});

export type GrnDetailResponseDto = z.infer<typeof grnDetailResponseDtoSchema>;

export const grnLineResponseSchema = z.object({
  line_no: z.number(),
  item_id: apiIdSchema,
  qty: z.string(),
  facility_id: apiIdSchema,
  revision_no: z.number(),
});

export const grnRevisionResponseSchema = z.object({
  id: apiIdSchema,
  revision_no: z.number(),
  reason: z.string().nullable(),
  created_at: z.string(),
  created_by: z.string().nullable(),
});

export const grnResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  grn_number: z.string(),
  supplier_id: z.string().nullable(),
  invoice_number: z.string().nullable(),
  invoice_date: z.string().nullable(),
  status: z.string(),
  revision_no: z.number(),
  submitted_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  lines: z.array(grnLineResponseSchema),
  revisions: z.array(grnRevisionResponseSchema),
});

export type GrnResponseDto = z.infer<typeof grnResponseDtoSchema>;

export type GrnLineDetail = {
  lineNo: number;
  itemId: string;
  qty: string;
  facilityId: string;
  revisionNo: number;
  itemName: string | null;
  skuCode: string | null;
  brand: string | null;
  uom: string | null;
  facilityName: string | null;
};

export type GrnRevisionDetail = {
  id: string;
  revisionNo: number;
  reason: string | null;
  createdAt: string;
  createdBy: string | null;
  createdByName: string | null;
};

export type GrnDetail = {
  id: string;
  companyId: string;
  grnNumber: string;
  supplierId: string | null;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  status: string;
  revisionNo: number;
  submittedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  lines: GrnLineDetail[];
  revisions: GrnRevisionDetail[];
  supplierName: string | null;
  createdByName: string | null;
};

export type Grn = Omit<GrnDetail, "lines" | "revisions"> & {
  lines: Array<{
    lineNo: number;
    itemId: string;
    qty: string;
    facilityId: string;
    revisionNo: number;
  }>;
  revisions: Array<{
    id: string;
    revisionNo: number;
    reason: string | null;
    createdAt: string;
    createdBy: string | null;
  }>;
};

function normalizeGrnLineDetail(
  dto: z.infer<typeof grnLineDetailResponseSchema>
): GrnLineDetail {
  return {
    lineNo: dto.line_no,
    itemId: dto.item_id,
    qty: dto.qty,
    facilityId: dto.facility_id,
    revisionNo: dto.revision_no,
    itemName: dto.item_name,
    skuCode: dto.sku_code,
    brand: dto.brand,
    uom: dto.uom,
    facilityName: dto.facility_name,
  };
}

function normalizeGrnRevisionDetail(
  dto: z.infer<typeof grnRevisionDetailResponseSchema>
): GrnRevisionDetail {
  return {
    id: dto.id,
    revisionNo: dto.revision_no,
    reason: dto.reason,
    createdAt: dto.created_at,
    createdBy: dto.created_by,
    createdByName: dto.created_by_name,
  };
}

export function normalizeGrnDetail(dto: GrnDetailResponseDto): GrnDetail {
  return {
    id: dto.id,
    companyId: dto.company_id,
    grnNumber: dto.grn_number,
    supplierId: dto.supplier_id,
    invoiceNumber: dto.invoice_number,
    invoiceDate: dto.invoice_date,
    status: dto.status,
    revisionNo: dto.revision_no,
    submittedAt: dto.submitted_at,
    cancelledAt: dto.cancelled_at,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    lines: dto.lines.map(normalizeGrnLineDetail),
    revisions: dto.revisions.map(normalizeGrnRevisionDetail),
    supplierName: dto.supplier_name,
    createdByName: dto.created_by_name,
  };
}

export function normalizeGrn(dto: GrnResponseDto): Grn {
  return {
    id: dto.id,
    companyId: dto.company_id,
    grnNumber: dto.grn_number,
    supplierId: dto.supplier_id,
    invoiceNumber: dto.invoice_number,
    invoiceDate: dto.invoice_date,
    status: dto.status,
    revisionNo: dto.revision_no,
    submittedAt: dto.submitted_at,
    cancelledAt: dto.cancelled_at,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    lines: dto.lines.map((line) => ({
      lineNo: line.line_no,
      itemId: line.item_id,
      qty: line.qty,
      facilityId: line.facility_id,
      revisionNo: line.revision_no,
    })),
    revisions: dto.revisions.map((revision) => ({
      id: revision.id,
      revisionNo: revision.revision_no,
      reason: revision.reason,
      createdAt: revision.created_at,
      createdBy: revision.created_by,
    })),
    supplierName: null,
    createdByName: null,
  };
}

export const grnListResponseDtoSchema = z.object({
  items: z.array(grnDetailResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const listGrnsQuerySchema = z.object({
  status: grnStatusSchema.optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().positive().optional(),
  offset: z.number().int().nonnegative().optional(),
});

export type ListGrnsQuery = z.infer<typeof listGrnsQuerySchema>;

export const grnCreateRequestSchema = z.object({
  supplier_id: z.string().nullable().optional(),
  invoice_number: z.string().nullable().optional(),
  invoice_date: z.string().nullable().optional(),
  lines: z.array(grnLineRequestSchema).optional(),
  idempotency_key: z.string().nullable().optional(),
  submit: z.boolean().default(false),
});

export type GrnCreateRequest = z.infer<typeof grnCreateRequestSchema>;

export const grnUpdateRequestSchema = z.object({
  supplier_id: z.string().nullable().optional(),
  invoice_number: z.string().nullable().optional(),
  invoice_date: z.string().nullable().optional(),
  lines: z.array(grnLineRequestSchema).nullable().optional(),
});

export type GrnUpdateRequest = z.infer<typeof grnUpdateRequestSchema>;

export const grnSubmitRequestSchema = z.object({
  lines: z.array(grnLineRequestSchema).nullable().optional(),
});

export type GrnSubmitRequest = z.infer<typeof grnSubmitRequestSchema>;