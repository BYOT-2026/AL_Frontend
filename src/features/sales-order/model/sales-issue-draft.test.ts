import { describe, expect, it } from "vitest";

import {
  extraSlipAccessoriesFromDraft,
  issueDraftError,
  issueLinesFromDraft,
} from "@/features/sales-order/model/sales-issue-draft";
import { goodsAllocationLine } from "@/features/sales-order/model/sales-fulfillment";
import type { SalesOrderLine } from "@/features/sales-order/model/sales-order.types";

const goods: SalesOrderLine = {
  id: "goods",
  itemId: "item",
  lineNo: 1,
  itemName: "Pendant",
  skuCode: null,
  uom: "PCS",
  orderedQty: "3.000",
  issuedQty: "0.000",
  billedQty: "0.000",
  unitPrice: "500.00",
  lineTotal: "1500.00",
  taxRate: "18.00",
  supplyTypeSnapshot: "goods",
};
const service = { ...goods, id: "service", supplyTypeSnapshot: "services" };

describe("sales order issue payload", () => {
  it("sends precise quantities split between facilities", () => {
    expect(
      goodsAllocationLine("goods", {
        warehouse: "0.100",
        store: "0.200",
        empty: "",
      })
    ).toEqual({
      sales_order_line_id: "goods",
      qty: "0.3",
      no_accessories_used: false,
      allocations: [
        { facility_id: "warehouse", qty: "0.100" },
        { facility_id: "store", qty: "0.200" },
      ],
    });
  });

  it("requires an explicit service accessory choice and keeps goods separate", () => {
    const empty = { allocations: {}, accessories: {}, noAccessories: false };
    expect(issueLinesFromDraft([service], { service: empty })).toEqual([]);
    expect(
      issueLinesFromDraft([service], {
        service: { ...empty, noAccessories: true },
      })
    ).toEqual([
      {
        sales_order_line_id: "service",
        qty: "1",
        accessories: [],
        no_accessories_used: true,
      },
    ]);
    expect(
      issueLinesFromDraft([service], {
        service: { ...empty, accessories: { accessory: { store: "2" } } },
      })
    ).toEqual([
      {
        sales_order_line_id: "service",
        qty: "1",
        no_accessories_used: false,
        accessories: [{ item_id: "accessory", facility_id: "store", qty: "2" }],
      },
    ]);
  });

  it("sends extra accessories for an issued service without billing the service again", () => {
    const empty = { allocations: {}, accessories: {}, noAccessories: false };
    expect(
      extraSlipAccessoriesFromDraft(
        [service],
        {
          service: {
            ...empty,
            accessories: { accessory: { store: "3" } },
          },
        },
        new Map([["service", "slip-line-1"]])
      )
    ).toEqual([
      {
        sales_slip_line_id: "slip-line-1",
        accessories: [{ item_id: "accessory", facility_id: "store", qty: "3" }],
      },
    ]);
    expect(
      issueLinesFromDraft(
        [service],
        {
          service: {
            ...empty,
            accessories: { accessory: { store: "3" } },
          },
        },
        new Set(["service"])
      )
    ).toEqual([]);
  });

  it("reports invalid entered quantities instead of silently omitting allocations", () => {
    expect(
      issueDraftError({
        goods: {
          allocations: { warehouse: "1", store: "-2" },
          accessories: {},
          noAccessories: false,
        },
      })
    ).toContain("valid");
    expect(
      issueDraftError({
        goods: {
          allocations: { warehouse: "1", store: "0" },
          accessories: {},
          noAccessories: false,
        },
      })
    ).toBeNull();
  });
});
