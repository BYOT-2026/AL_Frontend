import { describe, expect, it } from "vitest";

import {
  listInventoryQuerySchema,
  normalizeInventoryItem,
} from "@/features/inventory/model/inventory.types";

describe("listInventoryQuerySchema", () => {
  it("accepts status filter for GET /inventory", () => {
    expect(
      listInventoryQuerySchema.parse({ status: "active", limit: 50 })
    ).toEqual({ status: "active", limit: 50 });
  });
});

describe("normalizeInventoryItem", () => {
  it("maps OpenAPI inventory row shapes", () => {
    const row = normalizeInventoryItem({
      item_id: "11111111-1111-4111-8111-111111111111",
      sku_code: "SKU-1",
      item_name: "Bulb",
      brand: "Phillips",
      category: "Lamps",
      uom: "PCS",
      status: "active",
      facilities: [
        {
          facility_id: "22222222-2222-4222-8222-222222222222",
          facility_name: "Main",
          facility_kind: "warehouse",
          on_hand: "12.000",
        },
      ],
      total: "12.000",
    });
    expect(row.status).toBe("active");
    expect(row.category).toBe("Lamps");
    expect(row.itemId).toBe("11111111-1111-4111-8111-111111111111");
    expect(row.facilities[0]?.onHand).toBe("12.000");
    expect(row.total).toBe("12.000");
  });
});