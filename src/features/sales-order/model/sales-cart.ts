import { z } from "zod";

import type { components } from "@/lib/api-types";

type Schemas = components["schemas"];
export type SalesCart = Schemas["SalesCartResponse"];
export type SalesCartLine = Schemas["SalesCartLineResponse"];
export type SalesCartSummary = Schemas["SalesCartSummaryResponse"];

const facility = z.object({
  facility_id: z.string(),
  facility_name: z.string(),
  qty: z.string(),
});
const summary = z.object({
  sales_order_value: z.string(),
  issued_value: z.string(),
  final_order_value: z.string(),
  payment_received: z.string(),
  final_order_outstanding: z.string(),
  fulfilment_progress: z.string(),
  billing_progress: z.string(),
  collection_progress: z.string(),
});
const line = z.object({
  id: z.string(),
  line_no: z.number(),
  item_id: z.string(),
  sku_code: z.string().nullable(),
  item_name: z.string().nullable(),
  uom: z.string(),
  supply_type_snapshot: z.string(),
  unit_price: z.string(),
  line_total: z.string(),
  ordered_qty: z.string(),
  available_stock: z.string(),
  available_facilities: z.array(facility),
  shortage_qty: z.string(),
  issued_qty: z.string(),
  issued_facilities: z.array(facility),
  pending_qty: z.string(),
  billed_qty: z.string(),
  billed_service_amount: z.string(),
  remaining_service_amount: z.string(),
});
const serviceAccessory = z.object({
  item_id: z.string(),
  item_name: z.string(),
  qty: z.string(),
});
export const salesCartSchema = z.object({
  sales_order_id: z.string(),
  sales_order_number: z.string(),
  status: z.string(),
  summary,
  lines: z.array(line),
  service_accessories: z.array(serviceAccessory).optional(),
}) satisfies z.ZodType<SalesCart>;

export type IssueStock = {
  itemId: string;
  facilities: readonly {
    facilityId: string;
    facilityName: string;
    onHand: string;
  }[];
};

export function issueStockFromCart(cart: SalesCart): IssueStock[] {
  return cart.lines
    .filter((line) => line.supply_type_snapshot !== "services")
    .map((line) => ({
      itemId: line.item_id,
      facilities: line.available_facilities.map((facility) => ({
        facilityId: facility.facility_id,
        facilityName: facility.facility_name,
        onHand: facility.qty,
      })),
    }));
}
