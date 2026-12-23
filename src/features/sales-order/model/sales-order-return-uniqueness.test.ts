import { describe, expect, it } from "vitest";

import {
  duplicateReturnLineMessage,
  nextOpenReturnPair,
  openReturnFacilities,
  RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE,
  returnLinePairKey,
  takenReturnPairKeys,
} from "./sales-order-return-uniqueness";

describe("sales order return uniqueness", () => {
  it("treats the same item and facility as one pair", () => {
    expect(
      duplicateReturnLineMessage(
        [
          { itemId: "item-1", facilityId: "store" },
          { itemId: "item-1", facilityId: "store" },
        ],
        "item-1",
        "store"
      )
    ).toBe(RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE);
  });

  it("allows the same item at another facility", () => {
    expect(
      duplicateReturnLineMessage(
        [
          { itemId: "item-1", facilityId: "store" },
          { itemId: "item-1", facilityId: "warehouse" },
        ],
        "item-1",
        "store"
      )
    ).toBeNull();
  });

  it("offers the next unused facility for a new row", () => {
    const taken = takenReturnPairKeys(
      [{ itemId: "", facilityId: "" }],
      "item-1",
      "store"
    );
    expect(
      openReturnFacilities("item-1", ["store", "warehouse"], taken)
    ).toEqual(["warehouse"]);
    expect(
      nextOpenReturnPair(["item-1"], ["store", "warehouse"], taken)
    ).toEqual({ itemId: "item-1", facilityId: "warehouse" });
    expect(taken.has(returnLinePairKey("item-1", "store"))).toBe(true);
  });
});
