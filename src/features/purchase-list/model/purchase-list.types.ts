import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const purchaseListItemStateSchema = z.enum(["Draft", "Submitted"]);

export const linkedSalesOrderSummarySchema = z.object({
  id: apiIdSchema,
  sales_order_number: z.string(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
});

export const purchaseListPoAllocationSchema = z.object({
  purchase_order_id: apiIdSchema,
  po_no: z.string(),
  supplier_name: z.string(),
  allocated_qty: z.string(),
  status: z.enum(["Draft", "Submitted"]),
});

export const purchaseListItemResponseSchema = z.object({
  id: apiIdSchema,
  item_id: apiIdSchema.nullable().optional(),
  item_code: z.string().nullable().optional(),
  item_name: z.string().nullable().optional(),
  uom: z.string(),
  source_type: z.string(),
  state: z.string(),
  required_qty: z.string(),
  requested_qty: z.string(),
  plant: z.string(),
  outstanding_so_qty: z.string().nullable().optional(),
  available_stock: z.string().nullable().optional(),
  pending_qty: z.string().nullable().optional(),
  allocated_qty: z.string().nullable().optional(),
  reserved_qty: z.string().nullable().optional(),
  cancelled_qty: z.string().nullable().optional(),
  reconciled_qty: z.string().nullable().optional(),
  item_status: z.string().nullable().optional(),
  batch_no: z.string().nullable().optional(),
  submitted_at: z.string().nullable().optional(),
  manually_edited: z.boolean().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  created_by_name: z.string().nullable().optional(),
  sales_orders: z.array(linkedSalesOrderSummarySchema).optional(),
  purchase_order_allocations: z.array(purchaseListPoAllocationSchema).default([]),
});

export const purchaseListItemsResponseSchema = z.object({
  items: z.array(purchaseListItemResponseSchema),
});

export type LinkedSalesOrderSummary = {
  id: string;
  salesOrderNumber: string;
  customerName: string | null;
  salesExecutiveName: string | null;
};

export type PurchaseListPoAllocation = {
  purchaseOrderId: string;
  poNo: string;
  supplierName: string;
  allocatedQty: string;
  status: "Draft" | "Submitted";
};

export type PurchaseListItem = {
  id: string;
  itemId: string | null;
  itemCode: string | null;
  itemName: string | null;
  uom: string;
  sourceType: string;
  state: string;
  requiredQty: string;
  requestedQty: string;
  plant: string;
  outstandingSoQty: string | null;
  availableStock: string | null;
  pendingQty: string | null;
  allocatedQty: string | null;
  reservedQty: string | null;
  cancelledQty: string | null;
  reconciledQty: string | null;
  itemStatus: string | null;
  batchNo: string | null;
  submittedAt: string | null;
  manuallyEdited: boolean;
  customerName: string | null;
  salesExecutiveName: string | null;
  createdByName: string | null;
  salesOrders: LinkedSalesOrderSummary[];
  poAllocations: PurchaseListPoAllocation[];
};

function normalizeLinkedSalesOrder(
  dto: z.infer<typeof linkedSalesOrderSummarySchema>
): LinkedSalesOrderSummary {
  return {
    id: dto.id,
    salesOrderNumber: dto.sales_order_number,
    customerName: dto.customer_name ?? null,
    salesExecutiveName: dto.sales_executive_name ?? null,
  };
}

export function normalizePurchaseListItem(
  dto: z.infer<typeof purchaseListItemResponseSchema>
): PurchaseListItem {
  return {
    id: dto.id,
    itemId: dto.item_id ?? null,
    itemCode: dto.item_code ?? null,
    itemName: dto.item_name ?? null,
    uom: dto.uom,
    sourceType: dto.source_type,
    state: dto.state,
    requiredQty: dto.required_qty,
    requestedQty: dto.requested_qty,
    plant: dto.plant,
    outstandingSoQty: dto.outstanding_so_qty ?? null,
    availableStock: dto.available_stock ?? null,
    pendingQty: dto.pending_qty ?? null,
    allocatedQty: dto.allocated_qty ?? null,
    reservedQty: dto.reserved_qty ?? null,
    cancelledQty: dto.cancelled_qty ?? null,
    reconciledQty: dto.reconciled_qty ?? null,
    itemStatus: dto.item_status ?? null,
    batchNo: dto.batch_no ?? null,
    submittedAt: dto.submitted_at ?? null,
    manuallyEdited: Boolean(dto.manually_edited),
    customerName: dto.customer_name ?? null,
    salesExecutiveName: dto.sales_executive_name ?? null,
    createdByName: dto.created_by_name ?? null,
    salesOrders: (dto.sales_orders ?? []).map(normalizeLinkedSalesOrder),
    poAllocations: (dto.purchase_order_allocations ?? []).map((row) => ({
      purchaseOrderId: row.purchase_order_id,
      poNo: row.po_no,
      supplierName: row.supplier_name,
      allocatedQty: row.allocated_qty,
      status: row.status,
    })),
  };
}

export const purchaseQueueItemResponseSchema = z.object({
  queue_key: z.string(),
  item_id: apiIdSchema,
  item_code: z.string().nullable().optional(),
  item_name: z.string().nullable().optional(),
  uom: z.string(),
  plant: z.string(),
  required_qty: z.string(),
  requested_qty: z.string(),
  allocated_qty: z.string(),
  reserved_qty: z.string(),
  pending_qty: z.string(),
  purchase_list_item_ids: z.array(apiIdSchema),
  sales_orders: z.array(linkedSalesOrderSummarySchema).optional(),
});

export const purchaseQueueResponseSchema = z.object({
  items: z.array(purchaseQueueItemResponseSchema),
});

export type PurchaseQueueItem = {
  queueKey: string;
  itemId: string;
  itemCode: string | null;
  itemName: string | null;
  uom: string;
  plant: string;
  requiredQty: string;
  requestedQty: string;
  allocatedQty: string;
  reservedQty: string;
  pendingQty: string;
  purchaseListItemIds: string[];
  salesOrders: LinkedSalesOrderSummary[];
};

export function normalizePurchaseQueueItem(
  dto: z.infer<typeof purchaseQueueItemResponseSchema>
): PurchaseQueueItem {
  return {
    queueKey: dto.queue_key,
    itemId: dto.item_id,
    itemCode: dto.item_code ?? null,
    itemName: dto.item_name ?? null,
    uom: dto.uom,
    plant: dto.plant,
    requiredQty: dto.required_qty,
    requestedQty: dto.requested_qty,
    allocatedQty: dto.allocated_qty,
    reservedQty: dto.reserved_qty,
    pendingQty: dto.pending_qty,
    purchaseListItemIds: dto.purchase_list_item_ids,
    salesOrders: (dto.sales_orders ?? []).map(normalizeLinkedSalesOrder),
  };
}