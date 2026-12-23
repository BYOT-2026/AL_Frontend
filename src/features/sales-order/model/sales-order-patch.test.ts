import { describe, expect, it } from "vitest";
import { normalizeSalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import {
  buildSalesOrderPatch,
  salesOrderHeaderFromDetail,
} from "@/features/sales-order/model/sales-order-patch";

const order = normalizeSalesOrderDetail({
  id: "so-1",
  sales_order_number: "so-001",
  reference_id: "ref-1",
  order_date: "2026-12-22",
  status: "confirmed",
  customer_id: "customer-1",
  sales_executive: "user-1",
  referred_by: "Walk-in",
  mobile_number: "9999999999",
  is_approve_once: true,
  lines: [
    {
      id: "line-1",
      line_no: 1,
      item_id: "item-1",
      ordered_qty: "2.000",
      issued_qty: "0.000",
      unit_price: "100.00",
      line_total: "200.00",
      uom: "PCS",
    },
    {
      id: "line-2",
      line_no: 2,
      item_id: "item-2",
      ordered_qty: "1.000",
      issued_qty: "0.000",
      unit_price: "300.00",
      line_total: "300.00",
      uom: "PCS",
      supply_type_snapshot: "services",
    },
  ],
});

describe("Sales Order patch", () => {
  it("sends header, addition, removal and quantity edits in one request", () => {
    const result = buildSalesOrderPatch(
      order,
      { ...salesOrderHeaderFromDetail(order), referredBy: "Architect" },
      { "line-1": { orderedQty: "3", unitPrice: "100.00" } },
      ["line-2"],
      [{ key: "new-1", itemId: "item-3", orderedQty: "2", unitPrice: "50.00" }]
    );
    expect(result).toEqual({
      ok: true,
      body: {
        header: { referred_by: "Architect" },
        lines: [
          { id: "line-1", ordered_qty: "3", remove: false },
          { id: "line-2", remove: true },
          {
            item_id: "item-3",
            ordered_qty: "2",
            unit_price: "50.00",
            remove: false,
          },
        ],
      },
    });
  });

  it("keeps customer locked after confirmation and sends no unchanged lines", () => {
    expect(
      buildSalesOrderPatch(
        order,
        {
          ...salesOrderHeaderFromDetail(order),
          partyValue: "customer:11111111-1111-4111-8111-111111111111",
        },
        { "line-1": { orderedQty: "2", unitPrice: "100.00" } },
        [],
        []
      )
    ).toEqual({ ok: true, body: {} });
  });

  it("refuses a new line whose item is already on the order", () => {
    expect(
      buildSalesOrderPatch(
        order,
        salesOrderHeaderFromDetail(order),
        {},
        [],
        [
          {
            key: "new-1",
            itemId: "item-1",
            orderedQty: "1",
            unitPrice: "100.00",
          },
        ]
      )
    ).toEqual({
      ok: false,
      message: "Each item can appear only once on a sales order.",
    });
  });

  it("allows the same item again after its existing line is removed", () => {
    expect(
      buildSalesOrderPatch(
        order,
        salesOrderHeaderFromDetail(order),
        {},
        ["line-1"],
        [
          {
            key: "new-1",
            itemId: "item-1",
            orderedQty: "1",
            unitPrice: "100.00",
          },
        ]
      )
    ).toEqual({
      ok: true,
      body: {
        lines: [
          { id: "line-1", remove: true },
          {
            item_id: "item-1",
            ordered_qty: "1",
            unit_price: "100.00",
            remove: false,
          },
        ],
      },
    });
  });

  it("refuses an ordered quantity below issued quantity", () => {
    const issued = {
      ...order,
      lines: order.lines.map((line) =>
        line.id === "line-1"
          ? { ...line, issuedQty: "2.000", orderedQty: "3.000" }
          : line
      ),
    };
    expect(
      buildSalesOrderPatch(
        issued,
        salesOrderHeaderFromDetail(issued),
        { "line-1": { orderedQty: "1", unitPrice: "100.00" } },
        [],
        []
      )
    ).toEqual({
      ok: false,
      message: "Below issued qty",
    });
  });

  it("allows a customer change for a draft", () => {
    const draft = { ...order, status: "draft" };
    expect(
      buildSalesOrderPatch(
        draft,
        {
          ...salesOrderHeaderFromDetail(draft),
          partyValue: "customer:11111111-1111-4111-8111-111111111111",
        },
        {},
        [],
        []
      )
    ).toEqual({
      ok: true,
      body: { header: { customer_id: "11111111-1111-4111-8111-111111111111" } },
    });
  });
});
