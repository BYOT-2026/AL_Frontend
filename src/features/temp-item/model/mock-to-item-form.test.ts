import { describe, expect, it } from "vitest";

import { toItemCreateRequest } from "@/features/item/model/item-form-mappers";
import { mockToItemFormValues } from "@/features/temp-item/model/mock-to-item-form";

const sampleMock = {
  id: "01b25a24-219c-7c2e-970f-c4a92d189ed9",
  companyId: "01a25a24-219c-7c2e-970f-c4a92d189ed8",
  skuName: "Panel 24W",
  description: null,
  imageUrl: null,
  skuCode: "PNL-24",
  category: null,
  brand: "Arkah",
  uom: "pcs",
  hsn: "9405",
  gstRate: "18.00",
  itemType: "product",
  dlp: "1200.00",
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: "goods",
  isStockItem: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("mockToItemFormValues", () => {
  it("prefills item form and sets tempItemId for conversion POST", () => {
    const form = mockToItemFormValues(sampleMock);
    const wire = toItemCreateRequest(form);
    expect(wire.temp_item_id).toBe(sampleMock.id);
    expect(wire.sku_name).toBe("Panel 24W");
    expect(wire.is_stock_item).toBe(true);
  });
});