import { describe, expect, it } from "vitest";

import {
  sanitizeSalesOrderLineQtyInput,
  sanitizeSalesOrderUnitPriceInput,
} from "@/features/sales-order/model/sales-order-line-input";

describe("sales order line input sanitizers", () => {
  it("strips non-digits from ordered qty", () => {
    expect(sanitizeSalesOrderLineQtyInput("12a.3b")).toBe("12.3");
    expect(sanitizeSalesOrderLineQtyInput("-5")).toBe("5");
  });

  it("strips non-digits from unit price", () => {
    expect(sanitizeSalesOrderUnitPriceInput("₹1,234.56")).toBe("1234.56");
    expect(sanitizeSalesOrderUnitPriceInput("10..9x")).toBe("10.9");
  });
});