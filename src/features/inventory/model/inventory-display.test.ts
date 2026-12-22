import { describe, expect, it } from "vitest";

import {
  inventoryItemDetailsMetaLine,
  inventoryRowIdLabel,
} from "@/features/inventory/model/inventory-display";

describe("inventory display", () => {
  it("prefers sku code for part number column", () => {
    expect(
      inventoryRowIdLabel({
        itemId: "11111111-1111-4111-8111-111111111111",
        skuCode: "PN-99",
        itemName: "Bulb",
        brand: null,
        uom: null,
        status: null,
        category: null,
        facilities: [],
        total: "0",
      })
    ).toBe("PN-99");
  });

  it("formats item details meta with part number and brand", () => {
    expect(
      inventoryItemDetailsMetaLine({
        itemId: "11111111-1111-4111-8111-111111111111",
        skuCode: "PN-99",
        itemName: "Bulb",
        brand: "philips",
        uom: "PCS",
        status: null,
        category: null,
        facilities: [],
        total: "0",
      })
    ).toBe("PN-99 • Philips • PCS");
  });
});