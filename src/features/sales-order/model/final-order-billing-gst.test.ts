import { describe, expect, it } from "vitest";

import { finalOrderBillingLineGstRate } from "@/features/sales-order/model/final-order-billing-gst";
import type { FinalOrderDetail } from "@/features/sales-order/model/sales-fulfillment";

const billingLine: FinalOrderDetail["billing_lines"][number] = {
  item_id: "item-1",
  item_name: "Panel Light",
  uom: "PCS",
  qty: "2.000",
  unit_price: "500.00",
  line_total: "1180.00",
  is_service: false,
  source_line_ids: ["line-1", "line-2"],
};

const sourceLine = (
  id: string,
  taxRate: string | null
): FinalOrderDetail["lines"][number] => ({
  id,
  sales_order_line_id: "so-line",
  sales_slip_line_id: null,
  item_id: "item-1",
  item_name: "Panel Light",
  uom: "PCS",
  source_kind: "stock",
  source_number: null,
  qty: "1.000",
  unit_price: "500.00",
  tax_rate: taxRate,
  line_total: "590.00",
  returned_qty: "0.000",
});

describe("finalOrderBillingLineGstRate", () => {
  it("returns the shared tax rate from the source lines", () => {
    expect(
      finalOrderBillingLineGstRate(billingLine, [
        sourceLine("line-1", "18.00"),
        sourceLine("line-2", "18.00"),
      ])
    ).toBe("18.00");
  });

  it("returns null when source lines disagree or have no rate", () => {
    expect(
      finalOrderBillingLineGstRate(billingLine, [
        sourceLine("line-1", "18.00"),
        sourceLine("line-2", "12.00"),
      ])
    ).toBeNull();
    expect(
      finalOrderBillingLineGstRate(billingLine, [
        sourceLine("line-1", null),
        sourceLine("line-2", null),
      ])
    ).toBeNull();
  });
});
