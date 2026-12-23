import { z } from "zod";

import type { components } from "@/lib/api-types";
import {
  sumInventoryQtyStrings,
  isPositiveInventoryQty,
} from "@/lib/inventory/inventory-qty-math";

type Schemas = components["schemas"];

export type SlipCreateRequest = Schemas["SlipCreateRequest"];
export type SlipLineRequest = Schemas["SlipLineRequest"];
export type FinalOrderRequest = Schemas["FinalOrderRequest"];
export type SlipDetail = Schemas["SlipDetailResponse"];
export type BillingPreview = Schemas["BillingPreviewResponse"];
export type FinalOrderDetail = Schemas["FinalOrderDetailResponse"];
export type FinalOrderSummary = Schemas["FinalOrderResponse"];

const allocationSchema = z.object({
  facility_id: z.string(),
  facility_name: z.string(),
  qty: z.string(),
});

const slipLineSchema = z.object({
  id: z.string(),
  sales_order_line_id: z.string(),
  item_id: z.string(),
  item_name: z.string(),
  uom: z.string(),
  line_kind: z.enum(["goods", "service"]),
  qty: z.string(),
  returned_qty: z.string(),
  billed_qty: z.string(),
  service_billed: z.boolean(),
  no_accessories_used: z.boolean(),
  allocations: z.array(allocationSchema),
  accessories: z.array(
    allocationSchema.extend({
      item_id: z.string(),
      item_name: z.string(),
      uom: z.string().nullable(),
      returned_qty: z.string(),
    })
  ),
});

export const slipDetailSchema = z.object({
  id: z.string(),
  sales_order_id: z.string(),
  reference_id: z.string(),
  slip_number: z.string(),
  kind: z.enum(["dc", "sample", "regular"]),
  status: z.enum(["issued", "partially_returned", "returned", "billed"]),
  issue_date: z.string(),
  expected_return_date: z.string().nullable(),
  services_billed: z.boolean(),
  created_at: z.string(),
  remarks: z.string().nullable(),
  follow_up_activity_id: z.string().nullable(),
  lines: z.array(slipLineSchema),
}) satisfies z.ZodType<SlipDetail>;

const pageFields = { total: z.number(), limit: z.number(), offset: z.number() };
export const slipListSchema = z.object({
  ...pageFields,
  items: z.array(slipDetailSchema),
}) satisfies z.ZodType<Schemas["SlipListResponse"]>;

const billingLineSchema = z.object({
  sales_order_line_id: z.string(),
  sales_slip_line_id: z.string().nullable(),
  item_id: z.string(),
  item_name: z.string().nullable(),
  uom: z.string(),
  source_kind: z.string(),
  source_number: z.string().nullable(),
  qty: z.string(),
  unit_price: z.string(),
  tax_rate: z.string().nullable(),
  line_total: z.string(),
  remaining_service_amount: z.string().nullable(),
  service_amount_locked: z.boolean(),
});

export const billingPreviewSchema = z.object({
  lines: z.array(billingLineSchema),
  total_amount: z.string(),
  closes_order: z.boolean(),
}) satisfies z.ZodType<BillingPreview>;

export const finalOrderSummarySchema = z.object({
  id: z.string(),
  final_order_number: z.string(),
  sales_order_id: z.string(),
  sales_order_number: z.string(),
  reference_id: z.string(),
  customer_name: z.string().nullable(),
  sales_executive_name: z.string().nullable(),
  billing_scope: z.enum(["slip", "sales_order"]),
  status: z.enum(["draft", "submitted"]),
  bill_date: z.string(),
  total_amount: z.string(),
  tally_invoice_no: z.string().nullable(),
  created_at: z.string(),
}) satisfies z.ZodType<FinalOrderSummary>;

export const finalOrderListSchema = z.object({
  ...pageFields,
  items: z.array(finalOrderSummarySchema),
}) satisfies z.ZodType<Schemas["FinalOrderListResponse"]>;

export const finalOrderDetailSchema = finalOrderSummarySchema.extend({
  regular_slip_id: z.string().nullable(),
  tally_invoice_date: z.string().nullable(),
  submitted_at: z.string().nullable(),
  lines: z.array(
    z.object({
      id: z.string(),
      sales_order_line_id: z.string(),
      sales_slip_line_id: z.string().nullable(),
      item_id: z.string(),
      item_name: z.string(),
      uom: z.string(),
      source_kind: z.string(),
      source_number: z.string().nullable(),
      qty: z.string(),
      unit_price: z.string(),
      tax_rate: z.string().nullable(),
      line_total: z.string(),
      returned_qty: z.string(),
    })
  ),
  billing_lines: z.array(
    z.object({
      item_id: z.string(),
      item_name: z.string(),
      uom: z.string(),
      qty: z.string(),
      unit_price: z.string(),
      line_total: z.string(),
      is_service: z.boolean(),
      source_line_ids: z.array(z.string()),
    })
  ),
}) satisfies z.ZodType<FinalOrderDetail>;

export function goodsAllocationLine(
  lineId: string,
  draft: Record<string, string>
): SlipLineRequest | null {
  const allocations = Object.entries(draft)
    .filter(([, qty]) => isPositiveInventoryQty(qty))
    .map(([facility_id, qty]) => ({ facility_id, qty: qty.trim() }));
  const qty = sumInventoryQtyStrings(allocations.map((row) => row.qty));
  if (!qty || !isPositiveInventoryQty(qty)) return null;
  return {
    sales_order_line_id: lineId,
    qty,
    allocations,
    no_accessories_used: false,
  };
}

export function slipIsUnbilled(slip: SlipDetail): boolean {
  return slip.status !== "billed";
}

export function slipCanBill(slip: SlipDetail): boolean {
  return slip.status === "issued" || slip.status === "partially_returned";
}

export function serviceChargeAmountReady(amount: string): boolean {
  return /^\d+(\.\d{1,2})?$/.test(amount.trim());
}

export function salesDateToday(): string {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}
