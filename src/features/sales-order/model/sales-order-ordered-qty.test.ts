import { describe, expect, it } from "vitest";

import {
  salesOrderOrderedQtyBelowFloorMessage,
  salesOrderOrderedQtyFloor,
} from "@/features/sales-order/model/sales-order-ordered-qty";

describe("sales order ordered quantity floor", () => {
  it("uses issued quantity when nothing is billed", () => {
    expect(
      salesOrderOrderedQtyFloor({ issuedQty: "100.000", billedQty: "0.000" })
    ).toBe("100");
  });

  it("uses billed quantity when it is higher than issued", () => {
    expect(
      salesOrderOrderedQtyFloor({ issuedQty: "40.000", billedQty: "60.000" })
    ).toBe("60");
  });

  it("refuses a complete quantity below issued", () => {
    expect(
      salesOrderOrderedQtyBelowFloorMessage("99", {
        issuedQty: "100.000",
        billedQty: "0.000",
      })
    ).toBe("Below issued qty");
  });

  it("refuses a complete quantity below billed when billed is higher", () => {
    expect(
      salesOrderOrderedQtyBelowFloorMessage("50", {
        issuedQty: "40.000",
        billedQty: "60.000",
      })
    ).toBe("Below billed qty");
  });

  it("allows a quantity equal to the floor and ignores incomplete input", () => {
    expect(
      salesOrderOrderedQtyBelowFloorMessage("100", {
        issuedQty: "100.000",
        billedQty: "0.000",
      })
    ).toBeNull();
    expect(
      salesOrderOrderedQtyBelowFloorMessage("1.", {
        issuedQty: "100.000",
        billedQty: "0.000",
      })
    ).toBeNull();
  });
});
