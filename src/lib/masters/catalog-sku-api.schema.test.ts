import { describe, expect, it } from "vitest";

import {
  catalogSkuListResponseDtoSchema,
  catalogTaxabilityTypeSchema,
  normalizeCatalogSku,
} from "@/lib/masters/catalog-sku-api.schema";

const sharedListRow = {
  id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  company_id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  sku_code: "SKU-01",
  sku_name: "Sample SKU",
  description: "Wall washer",
  image_url: "/media/items/sample.png",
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

describe("catalogSkuListResponseDtoSchema", () => {
  it("accepts the shared items / temp-items list envelope", () => {
    const parsed = catalogSkuListResponseDtoSchema.safeParse({
      items: [sharedListRow],
      limit: 0,
      offset: 0,
      total: 0,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const row = normalizeCatalogSku(parsed.data.items[0]!);
    expect(row.skuName).toBe("Sample SKU");
    expect(row.description).toBe("Wall washer");
    expect(row.imageUrl).toBe("/media/items/sample.png");
    expect(row.gstRate).toBe("18");
  });
});

describe("catalogTaxabilityTypeSchema", () => {
  it("includes exempt", () => {
    expect(catalogTaxabilityTypeSchema.parse("exempt")).toBe("exempt");
  });
});