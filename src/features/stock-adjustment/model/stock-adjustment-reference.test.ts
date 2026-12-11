import { describe, expect, it } from "vitest";

import {
  formatStockAdjustmentListReference,
  formatStockAdjustmentNamingSeries,
  pickStockAdjustmentReferenceWire,
} from "@/features/stock-adjustment/model/stock-adjustment-reference";

describe("stock adjustment naming series", () => {
  it("formats ADJ-### with zero padding", () => {
    expect(formatStockAdjustmentNamingSeries(1)).toBe("ADJ-001");
    expect(formatStockAdjustmentNamingSeries(42)).toBe("ADJ-042");
  });

  it("prefers API reference when present", () => {
    expect(
      formatStockAdjustmentListReference(
        { reference: "ADJ-099" },
        { offset: 0, index: 0, total: 10 }
      )
    ).toBe("ADJ-099");
    expect(
      formatStockAdjustmentListReference(
        { reference: "adj-099" },
        { offset: 0, index: 0, total: 10 }
      )
    ).toBe("ADJ-099");
  });

  it("derives series from list position when reference is missing", () => {
    expect(
      formatStockAdjustmentListReference(
        { reference: null },
        { offset: 0, index: 0, total: 3 }
      )
    ).toBe("ADJ-003");
    expect(
      formatStockAdjustmentListReference(
        { reference: null },
        { offset: 0, index: 2, total: 3 }
      )
    ).toBe("ADJ-001");
  });

  it("picks reference-like fields from wire objects", () => {
    expect(
      pickStockAdjustmentReferenceWire({ name: "ADJ-001", id: "uuid" })
    ).toBe("ADJ-001");
  });
});