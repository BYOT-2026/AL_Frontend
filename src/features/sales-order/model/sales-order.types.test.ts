import { describe, expect, it } from "vitest";

import {
  normalizeSalesOrderDetail,
  salesOrderLineIsService,
} from "@/features/sales-order/model/sales-order.types";

describe("sales order display rules", () => {
  it("treats service lines as quantity-hidden", () => {
    expect(
      salesOrderLineIsService({
        id: "1",
        lineNo: 1,
        itemId: "item",
        uom: "Nos",
        orderedQty: "1.000",
        issuedQty: "0.000",
        unitPrice: "10.00",
        lineTotal: "10.00",
        taxRate: null,
        supplyTypeSnapshot: "services",
        itemName: "Install",
        skuCode: "SVC",
      })
    ).toBe(true);
  });

  it("keeps quantity and money as strings from the API", () => {
    const detail = normalizeSalesOrderDetail({
      id: "so-1",
      sales_order_number: "so-26-27-001",
      reference_id: "ref-1",
      quotation_id: null,
      order_date: "2026-12-21",
      status: "draft",
      lines: [
        {
          id: "line-1",
          line_no: 1,
          item_id: "item-1",
          uom: "Nos",
          ordered_qty: "2.000",
          issued_qty: "0.000",
          unit_price: "90.00",
          line_total: "180.00",
        },
      ],
    });
    expect(detail.lines[0]?.orderedQty).toBe("2.000");
    expect(detail.lines[0]?.unitPrice).toBe("90.00");
    expect(detail.approvals).toEqual([]);
    expect(detail.backupExecutiveIds).toEqual([]);
    expect(detail.mobileNumber).toBeNull();
  });
});
