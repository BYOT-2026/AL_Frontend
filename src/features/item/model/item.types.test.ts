import { describe, expect, it } from "vitest";

import {
  itemListResponseDtoSchema,
  normalizeItem,
} from "@/features/item/model/item.types";

const sharedRow = {
  id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  company_id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  sku_code: "SKU-01",
  sku_name: "Sample SKU",
  category: "Lighting",
  brand: "Arkah",
  uom: "pcs",
  hsn: "9405",
  gst_rate: "18.00",
  item_type: "product",
  dlp: "1250.00",
  status: "active",
  gst_applicability: null,
  taxability_type: null,
  type_of_supply: "goods",
  created_at: "2026-12-10T10:38:31.384Z",
  updated_at: "2026-12-10T10:38:31.384Z",
};

describe("itemListResponseDtoSchema", () => {
  it("accepts the shared list shape without item-only fields", () => {
    const parsed = itemListResponseDtoSchema.safeParse({
      items: [sharedRow],
      limit: 0,
      offset: 0,
      total: 0,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(normalizeItem(parsed.data.items[0]!)).toMatchObject({
      skuName: "Sample SKU",
      isStockItem: null,
      tempItemId: null,
    });
  });

  it("accepts full OpenAPI ItemResponse rows", () => {
    const parsed = itemListResponseDtoSchema.safeParse({
      items: [
        {
          ...sharedRow,
          temp_item_id: null,
          is_stock_item: true,
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(normalizeItem(parsed.data.items[0]!)).toMatchObject({
      isStockItem: true,
      tempItemId: null,
    });
  });
});