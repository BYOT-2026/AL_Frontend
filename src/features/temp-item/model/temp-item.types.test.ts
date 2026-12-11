import { describe, expect, it } from "vitest";

import {
  normalizeTempItem,
  tempItemListResponseDtoSchema,
} from "@/features/temp-item/model/temp-item.types";

describe("tempItemListResponseDtoSchema", () => {
  it("accepts OpenAPI temp-item list shape", () => {
    const parsed = tempItemListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          sku_code: "MOCK-01",
          sku_name: "Sample downlight",
          category: "Lighting",
          brand: "Arkah",
          uom: null,
          hsn: null,
          gst_rate: "18.00",
          item_type: "product",
          dlp: "1250.00",
          status: "active",
          gst_applicability: null,
          taxability_type: null,
          type_of_supply: "goods",
          is_stock_item: true,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(normalizeTempItem(parsed.data.items[0]!).skuName).toBe("Sample downlight");
  });
});