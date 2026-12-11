import { describe, expect, it } from "vitest";

import { stockTransferMatchesSearch } from "@/features/stock-transfer/model/stock-transfer-list-search";
import type { StockTransfer } from "@/features/stock-transfer/model/stock-transfer.types";

const row: StockTransfer = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  transferNumber: "TRF-001",
  sourceFacilityId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  destinationFacilityId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  itemId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  qty: "5.000",
  reason: "Replenish store",
  createdAt: "2026-01-01T00:00:00Z",
  createdBy: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  itemName: "Panel Light",
  skuCode: "PL-1",
  brand: "arkah",
  uom: "Nos",
  sourceFacilityName: "Warehouse 1",
  destinationFacilityName: "Store 1",
  createdByName: "Ops User",
  itemStatus: null,
};

describe("stockTransferMatchesSearch", () => {
  it("matches remarks and transfer id", () => {
    const ctx = {
      listContext: { offset: 0, index: 0, total: 1 },
    };
    expect(stockTransferMatchesSearch(row, "replenish", ctx)).toBe(true);
    expect(stockTransferMatchesSearch(row, "warehouse", ctx)).toBe(true);
    expect(stockTransferMatchesSearch(row, "trf-001", ctx)).toBe(true);
    expect(stockTransferMatchesSearch(row, "nomatch", ctx)).toBe(false);
  });
});