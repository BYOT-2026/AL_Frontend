import { describe, expect, it } from "vitest";

import {
  buildInventoryFacilityColumns,
  buildInventoryFacilityColumnsFromItems,
  onHandAtFacilityId,
} from "@/lib/inventory/inventory-facility-columns";

describe("buildInventoryFacilityColumns", () => {
  it("orders warehouses before stores then by name", () => {
    expect(
      buildInventoryFacilityColumns([
        { id: "s1", name: "Shop B", kind: "store" },
        { id: "w2", name: "WH B", kind: "warehouse" },
        { id: "w1", name: "WH A", kind: "warehouse" },
      ]).map((column) => column.facilityId)
    ).toEqual(["w1", "w2", "s1"]);
  });
});

describe("buildInventoryFacilityColumnsFromItems", () => {
  it("builds unique columns from inventory rows", () => {
    expect(
      buildInventoryFacilityColumnsFromItems([
        {
          facilities: [
            {
              facilityId: "w1",
              facilityName: "WH",
              facilityKind: "warehouse",
              onHand: "1",
            },
          ],
        },
      ]).map((column) => column.facilityId)
    ).toEqual(["w1"]);
  });
});

describe("onHandAtFacilityId", () => {
  it("matches quantity by facility id", () => {
    expect(
      onHandAtFacilityId(
        [
          {
            facilityId: "fac-a",
            facilityName: "Main",
            facilityKind: "warehouse",
            onHand: "4.000",
          },
        ],
        "fac-a"
      )
    ).toBe("4");
    expect(
      onHandAtFacilityId(
        [
          {
            facilityId: "fac-a",
            facilityName: "Main",
            facilityKind: "warehouse",
            onHand: "4.000",
          },
        ],
        "fac-b"
      )
    ).toBe("—");
  });
});