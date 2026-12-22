import { describe, expect, it } from "vitest";

import {
  allocationTotal,
  slipFacilityColumns,
  slipPendingQtyError,
} from "@/features/sales-order/model/sales-slip-create";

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
});
