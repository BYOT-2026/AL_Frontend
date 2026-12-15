import { describe, expect, it } from "vitest";

import { stockAdjustmentMatchesSearch } from "@/features/stock-adjustment/model/stock-adjustment-list-search";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";

const row: StockAdjustment = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  companyId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  facilityId: "11111111-1111-4111-8111-111111111111",
  itemId: "22222222-2222-4222-8222-222222222222",
  qtyDelta: "-2",
  reason: "Cycle count correction",
  destination: "correction",
  reference: null,
  createdAt: "2026-12-11T10:00:00Z",
  createdBy: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  itemName: "Bulb",
  skuCode: "B-1",
  brand: "phillips",
  uom: "PCS",
  facilityName: "Store 1",
  createdByName: "Ada Rep",
  itemStatus: null,
};

describe("stockAdjustmentMatchesSearch", () => {
  it("matches remarks and tags case-insensitively", () => {
    const ctx = { listContext: { offset: 0, index: 0, total: 1 } };

    expect(stockAdjustmentMatchesSearch(row, "correction", ctx)).toBe(true);
    expect(stockAdjustmentMatchesSearch(row, "store 1", ctx)).toBe(true);
    expect(stockAdjustmentMatchesSearch(row, "bulb", ctx)).toBe(true);
    expect(stockAdjustmentMatchesSearch(row, "ada", ctx)).toBe(true);
    expect(stockAdjustmentMatchesSearch(row, "store bulb", ctx)).toBe(true);
  });
});