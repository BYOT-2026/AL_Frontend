import { describe, expect, it } from "vitest";

import {
  allocationTotal,
  expressBalanceAllocations,
  expressBillLines,
  expressSplitIncomplete,
  issuedServiceAccessorySummary,
  issuedUnbilledServiceSources,
  slipFacilityColumns,
  slipPendingQtyError,
} from "@/features/sales-order/model/sales-slip-create";
import type { SalesOrderLine } from "@/features/sales-order/model/sales-order.types";

describe("salesSlipCreate", () => {
  it("orders Warehouse then Store like the demo", () => {
    expect(
      slipFacilityColumns(undefined, [
        {
          itemId: "item-1",
          facilities: [
            { facilityId: "s", facilityName: "Store", onHand: "1" },
            { facilityId: "w", facilityName: "Warehouse", onHand: "2" },
          ],
        },
      ]).map((column) => column.facilityName)
    ).toEqual(["Warehouse", "Store"]);
  });

  it("keeps facilities that have no stock on the selected item", () => {
    expect(
      slipFacilityColumns(
        [
          {
            id: "line-1",
            available_facilities: [
              {
                facility_id: "s1",
                facility_name: "Store 1",
                qty: "4",
              },
            ],
            issued_facilities: [],
          } as never,
        ],
        [],
        [
          { id: "w1", name: "Warehouse 1", kind: "warehouse" },
          { id: "s1", name: "Store 1", kind: "store" },
        ]
      ).map((column) => column.facilityName)
    ).toEqual(["Warehouse 1", "Store 1"]);
  });

  it("sums facility allocations as strings", () => {
    expect(allocationTotal({ w: "1.5", s: "2" })).toBe("3.5");
  });

  it("flags quantity over pending", () => {
    expect(slipPendingQtyError("5", "4")).toBe("Exceeds pending (4)");
    expect(slipPendingQtyError("4", "4")).toBeNull();
  });

  it("fills the other facility for Express Bill", () => {
    expect(
      expressBalanceAllocations(
        { warehouse: "", store: "" },
        "warehouse",
        "0.9",
        "1.2",
        ["warehouse", "store"]
      )
    ).toEqual({ warehouse: "0.9", store: "0.3" });
    expect(
      expressBalanceAllocations(
        { warehouse: "0.9", store: "0.3" },
        "store",
        "0.2",
        "1.2",
        ["warehouse", "store"]
      )
    ).toEqual({ warehouse: "1", store: "0.2" });
    expect(expressSplitIncomplete("0.9", "1.2")).toBe(true);
    expect(expressSplitIncomplete("1.2", "1.2")).toBe(false);
  });

  it("keeps only remaining Express Bill lines", () => {
    const goods: SalesOrderLine = {
      id: "goods",
      lineNo: 1,
      itemId: "item-1",
      itemName: "Pendant",
      skuCode: "P1",
      orderedQty: "4",
      issuedQty: "4",
      unitPrice: "500",
      lineTotal: "2000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    };
    const pending: SalesOrderLine = { ...goods, id: "pending", issuedQty: "1" };
    const service: SalesOrderLine = {
      ...goods,
      id: "service",
      itemId: "svc",
      itemName: "Install",
      supplyTypeSnapshot: "services",
    };
    expect(
      expressBillLines(
        [goods, pending, service],
        [
          {
            id: "goods",
            pending_qty: "0",
            remaining_service_amount: "0.00",
          } as never,
          {
            id: "pending",
            pending_qty: "3",
            remaining_service_amount: "0.00",
          } as never,
          {
            id: "service",
            pending_qty: "0",
            remaining_service_amount: "50.00",
          } as never,
        ]
      ).map((line) => line.id)
    ).toEqual(["pending", "service"]);
  });

  it("keeps an issued unbilled service on Express Bill so more accessories can be tagged", () => {
    const service: SalesOrderLine = {
      id: "service",
      lineNo: 1,
      itemId: "svc",
      itemName: "ITC",
      skuCode: "ITC",
      orderedQty: "1",
      issuedQty: "1",
      unitPrice: "5000",
      lineTotal: "5000",
      supplyTypeSnapshot: "services",
      taxRate: "18",
      uom: "NOS",
    };
    expect(
      expressBillLines(
        [service],
        [
          {
            id: "service",
            pending_qty: "0",
            remaining_service_amount: "5000.00",
          } as never,
        ]
      ).map((line) => line.id)
    ).toEqual(["service"]);
    const sources = issuedUnbilledServiceSources([
      {
        id: "slip-1",
        sales_order_id: "so-1",
        reference_id: "ref-1",
        slip_number: "dc-1",
        kind: "dc",
        status: "issued",
        issue_date: "2026-12-22",
        expected_return_date: null,
        services_billed: false,
        created_at: "2026-12-22T00:00:00Z",
        remarks: null,
        follow_up_activity_id: null,
        lines: [
          {
            id: "slip-line-1",
            sales_order_line_id: "service",
            item_id: "svc",
            item_name: "ITC",
            uom: "NOS",
            line_kind: "service",
            qty: "1.000",
            returned_qty: "0.000",
            billed_qty: "0.000",
            service_billed: false,
            no_accessories_used: false,
            allocations: [],
            accessories: [
              {
                facility_id: "store",
                facility_name: "Store 1",
                qty: "5.000",
                item_id: "nut",
                item_name: "Nut",
                uom: "NOS",
                returned_qty: "0.000",
              },
            ],
          },
        ],
      },
    ]);
    const source = sources.get("service");
    expect(source?.slipLineId).toBe("slip-line-1");
    expect(source && issuedServiceAccessorySummary(source)).toBe(
      "Already tagged on dc-1: Nut 5"
    );
  });
});
