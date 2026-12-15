import { describe, expect, it } from "vitest";

import {
  buildItemCatalogStatusLookup,
  resolveItemCatalogStatus,
  resolveItemStatusForStockOpsListRow,
} from "@/lib/inventory/item-catalog-status-lookup";

describe("item catalog status lookup", () => {
  it("prefers catalog status over inventory list", () => {
    const lookup = buildItemCatalogStatusLookup({
      catalogItems: [{ id: "a", status: "disabled" }],
      inventoryItems: [
        {
          itemId: "a",
          skuCode: null,
          itemName: "A",
          brand: null,
          uom: null,
          status: "active",
          facilities: [],
          total: "0",
        },
      ],
    });
    expect(resolveItemCatalogStatus(lookup, "a")).toBe("disabled");
  });

  it("prefers API item status on stock ops list rows", () => {
    const lookup = buildItemCatalogStatusLookup({
      catalogItems: [{ id: "c", status: "active" }],
    });
    expect(
      resolveItemStatusForStockOpsListRow("c", "disabled", lookup)
    ).toBe("disabled");
    expect(resolveItemStatusForStockOpsListRow("c", null, lookup)).toBe(
      "active"
    );
  });

  it("falls back to inventory when catalog missing", () => {
    const lookup = buildItemCatalogStatusLookup({
      inventoryItems: [
        {
          itemId: "b",
          skuCode: null,
          itemName: "B",
          brand: null,
          uom: null,
          status: "active",
          facilities: [],
          total: "0",
        },
      ],
    });
    expect(resolveItemCatalogStatus(lookup, "b")).toBe("active");
  });
});