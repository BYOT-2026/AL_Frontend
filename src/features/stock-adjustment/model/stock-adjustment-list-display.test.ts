import { describe, expect, it } from "vitest";

import {
  stockAdjustmentListItemDetails,
  stockAdjustmentListItemDetailsFromRow,
} from "@/features/stock-adjustment/model/stock-adjustment-list-display";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";

describe("stockAdjustmentListItemDetails", () => {
  it("formats catalog item like inventory list", () => {
    const details = stockAdjustmentListItemDetails("item-1", {
      itemName: "COB WarWhite 12 W",
      skuCode: "WW-12",
      brand: "arkah",
      uom: "Nos",
    });
    expect(details.title).toBe("COB WarWhite 12 W");
    expect(details.meta).toContain("WW-12");
  });

  it("formats list row from API display fields", () => {
    const row = {
      itemId: "item-1",
      itemName: "COB WarWhite 12 W",
      skuCode: "WW-12",
      brand: "arkah",
      uom: "Nos",
    } as StockAdjustment;

    const details = stockAdjustmentListItemDetailsFromRow(row);
    expect(details.title).toBe("COB WarWhite 12 W");
    expect(details.meta).toContain("WW-12");
  });

  it("falls back when item name is missing", () => {
    const details = stockAdjustmentListItemDetails(
      "22222222-2222-4222-8222-222222222222",
      null
    );
    expect(details.meta).toBe("—");
  });
});