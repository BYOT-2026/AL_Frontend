import { describe, expect, it } from "vitest";

import { stockTransferListItemDetailsFromRow } from "@/features/stock-transfer/model/stock-transfer-list-display";
import type { StockTransfer } from "@/features/stock-transfer/model/stock-transfer.types";

const baseRow = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  transferNumber: "TRF-001",
  sourceFacilityId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  destinationFacilityId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  itemId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  qty: "1",
  reason: "",
  createdAt: "2026-01-01T00:00:00Z",
  createdBy: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  itemName: "COB WarWhite",
  skuCode: "WW-12",
  brand: "phillips",
  uom: "PCS",
  sourceFacilityName: "A",
  destinationFacilityName: "B",
  createdByName: null,
  itemStatus: null,
} satisfies StockTransfer;

describe("stockTransferListItemDetailsFromRow", () => {
  it("formats brand like inventory and adjustment lists", () => {
    const details = stockTransferListItemDetailsFromRow(baseRow);
    expect(details.meta).toContain("Phillips");
    expect(details.meta).not.toContain("phillips");
  });
});