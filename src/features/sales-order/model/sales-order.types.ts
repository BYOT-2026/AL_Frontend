import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const salesOrderStatusSchema = z.enum([
  "draft",
  "confirmed",
  "submitted",
  "canceled",
]);

export type SalesOrderStatus = z.infer<typeof salesOrderStatusSchema>;

export const salesOrderLineResponseSchema = z.object({
  id: apiIdSchema,
  line_no: z.number(),
  item_id: apiIdSchema,
  uom: z.string().nullable(),
  quotation_item_id: apiIdSchema.nullable().optional(),
  ordered_qty: z.string(),
  issued_qty: z.string().optional(),
  billed_qty: z.string().optional(),
  billed_service_amount: z.string().optional(),
  unit_price: z.string(),
  line_total: z.string(),
  tax_rate: z.string().nullable().optional(),
  supply_type_snapshot: z.string().nullable().optional(),
  item_name: z.string().nullable().optional(),
  sku_code: z.string().nullable().optional(),
});

export const salesOrderApprovalResponseSchema = z.object({
  id: apiIdSchema,
  kind: z.string(),
  status: z.string(),
  edit_policy: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  requested_at: z.string(),
  requested_by: apiIdSchema,
  decided_at: z.string().nullable().optional(),
  decided_by: apiIdSchema.nullable().optional(),
});

export const salesOrderDetailResponseSchema = z.object({
  id: apiIdSchema,
  sales_order_number: z.string(),
  reference_id: apiIdSchema,
  quotation_id: apiIdSchema.nullable().optional(),
  quotation_number: z.string().nullable().optional(),
  order_date: z.string(),
  status: z.string(),
  ref_name: z.string().nullable().optional(),
  customer_id: apiIdSchema.nullable().optional(),
  customer_name: z.string().nullable().optional(),
  lead_id: apiIdSchema.nullable().optional(),
  lead_name: z.string().nullable().optional(),
  confirmed_at: z.string().nullable().optional(),
  canceled_at: z.string().nullable().optional(),
  cancel_reason: z.string().nullable().optional(),
  sales_executive: apiIdSchema.nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  backup_executive: z.array(apiIdSchema).nullable().optional(),
  backup_executive_names: z
    .array(z.string().nullable())
    .nullable()
    .optional(),
  mobile_number: z.string().nullable().optional(),
  referred_by: z.string().nullable().optional(),
  is_pos_sale: z.boolean().optional(),
  is_approve_once: z.boolean().optional(),
  is_always_approve: z.boolean().optional(),
  lines: z.array(salesOrderLineResponseSchema),
  approvals: z.array(salesOrderApprovalResponseSchema).optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const salesOrderListResponseSchema = z.object({
  items: z.array(
    z.object({
      id: apiIdSchema,
      sales_order_number: z.string(),
      order_date: z.string(),
      status: z.string(),
      ref_name: z.string().nullable().optional(),
      customer_id: apiIdSchema.nullable().optional(),
      quotation_id: apiIdSchema.nullable().optional(),
      quotation_number: z.string().nullable().optional(),
      mobile_number: z.string().nullable().optional(),
      customer_name: z.string().nullable().optional(),
      lead_name: z.string().nullable().optional(),
      sales_executive: apiIdSchema.nullable().optional(),
      sales_executive_name: z.string().nullable().optional(),
      backup_executive: z.array(apiIdSchema).nullable().optional(),
      backup_executive_names: z
        .array(z.string().nullable())
        .nullable()
        .optional(),
    })
  ),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type SalesOrderLine = {
  id: string;
  lineNo: number;
  itemId: string;
  uom: string | null;
  orderedQty: string;
  issuedQty: string;
  billedQty?: string;
  billedServiceAmount?: string;
  unitPrice: string;
  lineTotal: string;
  taxRate: string | null;
  supplyTypeSnapshot: string | null;
  itemName: string | null;
  skuCode: string | null;
};

export type SalesOrderApproval = {
  id: string;
  kind: string;
  status: string;
  editPolicy: string | null;
  reason: string | null;
};

export type SalesOrderDetail = {
  id: string;
  salesOrderNumber: string;
  referenceId: string;
  quotationId: string | null;
  quotationNumber: string | null;
  orderDate: string;
  status: SalesOrderStatus | string;
  refName: string | null;
  customerId: string | null;
  customerName: string | null;
  leadId: string | null;
  leadName: string | null;
  salesExecutiveName: string | null;
  backupExecutiveNames: string[];
  confirmedAt: string | null;
  canceledAt: string | null;
  cancelReason: string | null;
  salesExecutiveId: string | null;
  backupExecutiveIds: string[];
  mobileNumber: string | null;
  referredBy: string | null;
  isPosSale: boolean;
  isApproveOnce: boolean;
  isAlwaysApprove: boolean;
  lines: SalesOrderLine[];
  approvals: SalesOrderApproval[];
};

export type SalesOrderListItem = {
  id: string;
  salesOrderNumber: string;
  orderDate: string;
  status: string;
  refName: string | null;
  customerId: string | null;
  customerName: string | null;
  leadName: string | null;
  quotationId: string | null;
  quotationNumber: string | null;
  mobileNumber: string | null;
  salesExecutiveId: string | null;
  salesExecutiveName: string | null;
  backupExecutiveIds: string[];
  backupExecutiveNames: string[];
};

export const listSalesOrdersQuerySchema = z.object({
  status: z.string().optional(),
  q: z.string().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListSalesOrdersQuery = z.infer<typeof listSalesOrdersQuerySchema>;

function normalizeLine(
  dto: z.infer<typeof salesOrderLineResponseSchema>
): SalesOrderLine {
  return {
    id: dto.id,
    lineNo: dto.line_no,
    itemId: dto.item_id,
    uom: dto.uom,
    orderedQty: dto.ordered_qty,
    issuedQty: dto.issued_qty ?? "0",
    billedQty: dto.billed_qty,
    billedServiceAmount: dto.billed_service_amount,
    unitPrice: dto.unit_price,
    lineTotal: dto.line_total,
    taxRate: dto.tax_rate ?? null,
    supplyTypeSnapshot: dto.supply_type_snapshot ?? null,
    itemName: dto.item_name ?? null,
    skuCode: dto.sku_code ?? null,
  };
}

export function normalizeSalesOrderDetail(
  dto: z.infer<typeof salesOrderDetailResponseSchema>
): SalesOrderDetail {
  return {
    id: dto.id,
    salesOrderNumber: dto.sales_order_number,
    referenceId: dto.reference_id,
    quotationId: dto.quotation_id ?? null,
    quotationNumber: dto.quotation_number ?? null,
    orderDate: dto.order_date,
    status: dto.status,
    refName: dto.ref_name ?? null,
    customerId: dto.customer_id ?? null,
    customerName: dto.customer_name ?? null,
    leadId: dto.lead_id ?? null,
    leadName: dto.lead_name ?? null,
    confirmedAt: dto.confirmed_at ?? null,
    canceledAt: dto.canceled_at ?? null,
    cancelReason: dto.cancel_reason ?? null,
    salesExecutiveId: dto.sales_executive ?? null,
    salesExecutiveName: dto.sales_executive_name ?? null,
    backupExecutiveIds: dto.backup_executive ?? [],
    backupExecutiveNames: (dto.backup_executive_names ?? [])
      .map((name) => name?.trim() ?? "")
      .filter((name) => name !== ""),
    mobileNumber: dto.mobile_number ?? null,
    referredBy: dto.referred_by ?? null,
    isPosSale: Boolean(dto.is_pos_sale),
    isApproveOnce: Boolean(dto.is_approve_once),
    isAlwaysApprove: Boolean(dto.is_always_approve),
    lines: dto.lines.map(normalizeLine),
    approvals: (dto.approvals ?? []).map((row) => ({
      id: row.id,
      kind: row.kind,
      status: row.status,
      editPolicy: row.edit_policy ?? null,
      reason: row.reason ?? null,
    })),
  };
}

export function normalizeSalesOrderListItem(
  dto: z.infer<typeof salesOrderListResponseSchema>["items"][number]
): SalesOrderListItem {
  return {
    id: dto.id,
    salesOrderNumber: dto.sales_order_number,
    orderDate: dto.order_date,
    status: dto.status,
    refName: dto.ref_name ?? null,
    customerId: dto.customer_id ?? null,
    customerName: dto.customer_name ?? null,
    leadName: dto.lead_name ?? null,
    quotationId: dto.quotation_id ?? null,
    quotationNumber: dto.quotation_number ?? null,
    mobileNumber: dto.mobile_number ?? null,
    salesExecutiveId: dto.sales_executive ?? null,
    salesExecutiveName: dto.sales_executive_name ?? null,
    backupExecutiveIds: dto.backup_executive ?? [],
    backupExecutiveNames: (dto.backup_executive_names ?? [])
      .map((name) => name?.trim() ?? "")
      .filter((name) => name !== ""),
  };
}

export function salesOrderLineIsService(line: SalesOrderLine): boolean {
  return line.supplyTypeSnapshot?.trim().toLowerCase() === "services";
}
