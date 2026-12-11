import { describe, expect, it } from "vitest";

import { formatStockAdjustmentCreatedBy } from "@/features/stock-adjustment/model/stock-adjustment-created-by";

describe("formatStockAdjustmentCreatedBy", () => {
  it("resolves display name from lookup", () => {
    expect(
      formatStockAdjustmentCreatedBy("user-1", { "user-1": "Priya Nair" })
    ).toBe("Priya Nair");
  });

  it("falls back when name is unknown", () => {
    expect(formatStockAdjustmentCreatedBy("user-1")).toBe("—");
  });
});