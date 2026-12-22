import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const purchaseOrderLineSchema = z.object({
  id: apiIdSchema,
  item_id: apiIdSchema,
  item_code: z.string().nullable().optional(),
  item_name: z.string(),
  uom: z.string(),
  required_qty: z.string().optional(),
  po_qty: z.string(),
  rate: z.string(),
  discount_pct: z.string(),
  tax_pct: z.string(),
  plant: z.string(),
});

export const purchaseOrderRemarkSchema = z.object({
  id: apiIdSchema,
  remarks: z.string(),
  created_by: apiIdSchema.nullable().optional(),
  created_at: z.string(),
});

const purchaseOrderResponseSchema = z.object({
  id: apiIdSchema,
  po_no: z.string(),
  supplier_id: apiIdSchema,
  supplier_name: z.string().nullable().optional(),
  po_date: z.string(),
  status: z.string(),
  plant: z.string(),
  notes: z.string().nullable().optional(),
  line_count: z.number().optional(),
  total_qty: z.string().optional(),
  created_by: apiIdSchema.nullable().optional(),
  created_by_name: z.string().nullable().optional(),
  remarks: z.array(purchaseOrderRemarkSchema).optional(),
});

export const purchaseOrderDetailSchema = purchaseOrderResponseSchema.extend({
  lines: z.array(purchaseOrderLineSchema),
});

export const purchaseOrderListResponseSchema = z.object({
  items: z.array(purchaseOrderResponseSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type PurchaseOrderLine = {
  id: string;
  itemId: string;
  itemCode: string | null;
  itemName: string;
  uom: string;
  requiredQty: string;
  poQty: string;
  rate: string;
  discountPct: string;
  taxPct: string;
  plant: string;
};

export type PurchaseOrderRemark = {
  id: string;
  remarks: string;
  createdBy: string | null;
  createdAt: string;
};

export type PurchaseOrderDetail = {
  id: string;
  poNo: string;
  supplierId: string;
  supplierName: string | null;
  poDate: string;
  status: string;
  plant: string;
  notes: string | null;
  lines: PurchaseOrderLine[];
  remarks: PurchaseOrderRemark[];
};

export type PurchaseOrderListItem = {
  id: string;
  poNo: string;
  poDate: string;
  status: string;
  supplierName: string | null;
  plant: string | null;
  lineCount: number;
  totalQty: string;
  createdByName: string | null;
  latestRemark: string | null;
};

function normalizePurchaseOrderRemark(
  dto: z.infer<typeof purchaseOrderRemarkSchema>
): PurchaseOrderRemark {
  return {
    id: dto.id,
    remarks: dto.remarks,
    createdBy: dto.created_by ?? null,
    createdAt: dto.created_at,
  };
}

export function purchaseOrderLatestRemarkText(
  remarks: PurchaseOrderRemark[]
): string | null {
  if (remarks.length === 0) return null;
  const sorted = [...remarks].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const text = sorted[0]?.remarks.trim() ?? "";
  return text !== "" ? text : null;
}

export function normalizePurchaseOrderLine(
  dto: z.infer<typeof purchaseOrderLineSchema>
): PurchaseOrderLine {
  return {
    id: dto.id,
    itemId: dto.item_id,
    itemCode: dto.item_code ?? null,
    itemName: dto.item_name,
    uom: dto.uom,
    requiredQty: dto.required_qty ?? "0",
    poQty: dto.po_qty,
    rate: dto.rate,
    discountPct: dto.discount_pct,
    taxPct: dto.tax_pct,
    plant: dto.plant,
  };
}

export function normalizePurchaseOrderListItem(
  dto: z.infer<typeof purchaseOrderResponseSchema>
): PurchaseOrderListItem {
  const remarks = (dto.remarks ?? []).map(normalizePurchaseOrderRemark);
  return {
    id: dto.id,
    poNo: dto.po_no,
    poDate: dto.po_date,
    status: dto.status,
    supplierName: dto.supplier_name ?? null,
    plant: dto.plant?.trim() || null,
    lineCount: dto.line_count ?? 0,
    totalQty: dto.total_qty ?? "0.00",
    createdByName: dto.created_by_name?.trim() || null,
    latestRemark: purchaseOrderLatestRemarkText(remarks),
  };
}

export function normalizePurchaseOrderDetail(
  dto: z.infer<typeof purchaseOrderDetailSchema>
): PurchaseOrderDetail {
  return {
    id: dto.id,
    poNo: dto.po_no,
    supplierId: dto.supplier_id,
    supplierName: dto.supplier_name ?? null,
    poDate: dto.po_date,
    status: dto.status,
    plant: dto.plant,
    notes: dto.notes ?? null,
    lines: dto.lines.map(normalizePurchaseOrderLine),
    remarks: (dto.remarks ?? []).map(normalizePurchaseOrderRemark),
  };
}