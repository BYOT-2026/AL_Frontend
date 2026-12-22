import { describe, expect, it } from "vitest";

import { inventoryItemMatchesStatusView } from "@/features/inventory/model/inventory-list-status-filter";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";

const row = (status: string | null): InventoryItem => ({
  itemId: "id-1",
  skuCode: null,
  itemName: "Bulb",
  brand: null,
  uom: null,
  status,
  category: null,
  facilities: [],
  total: "1",
});

describe("inventoryItemMatchesStatusView", () => {
  it("filters active and disabled rows", () => {
    expect(inventoryItemMatchesStatusView(row("active"), "active")).toBe(true);
    expect(inventoryItemMatchesStatusView(row("disabled"), "active")).toBe(
      false
    );
    expect(inventoryItemMatchesStatusView(row("inactive"), "active")).toBe(
      false
    );
    expect(inventoryItemMatchesStatusView(row("disabled"), "disabled")).toBe(
      true
    );
    expect(inventoryItemMatchesStatusView(row(null), "disabled")).toBe(false);
    expect(inventoryItemMatchesStatusView(row(null), "active")).toBe(true);
    expect(inventoryItemMatchesStatusView(row("disabled"), "all")).toBe(true);
  });
});