import { describe, expect, it } from "vitest";

import { CATALOG_SKU_FORM_DEFAULTS } from "@/lib/masters/catalog-sku-form.schema";
import {
  ITEM_FORM_DEFAULTS,
  itemFormSchema,
} from "@/features/item/model/item-form.schema";
import {
  TEMP_ITEM_FORM_DEFAULTS,
  tempItemFormSchema,
} from "@/features/temp-item/model/temp-item-form.schema";
import {
  catalogSkuFormValuesForWire,
  clearNonStockCatalogFields,
} from "@/lib/masters/catalog-stock-item-form";

describe("catalogSkuFormValuesForWire", () => {
  it("clears stock-only fields when not maintaining stock", () => {
    const filled = {
      ...CATALOG_SKU_FORM_DEFAULTS,
      skuName: "Install visit",
      brand: "Arkah",
      skuCode: "SVC-1",
      uom: "Nos",
      itemType: "product" as const,
    };

    expect(clearNonStockCatalogFields(filled)).toMatchObject({
      brand: "",
      skuCode: "",
      uom: "",
      itemType: "",
      dlp: "",
      skuName: "Install visit",
    });

    expect(catalogSkuFormValuesForWire(filled, false)).toEqual(
      clearNonStockCatalogFields(filled)
    );
    expect(catalogSkuFormValuesForWire(filled, true)).toBe(filled);
  });
});

describe("itemFormSchema stock rules", () => {
  it("requires catalog and GST fields when maintain stock is on", () => {
    const parsed = itemFormSchema.safeParse({
      ...ITEM_FORM_DEFAULTS,
      skuName: "Panel",
      isStockItem: true,
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const paths = parsed.error.issues.map((issue) => issue.path[0]);
    expect(paths).toContain("uom");
    expect(paths).toContain("itemType");
    expect(paths).toContain("brand");
    expect(paths).toContain("skuCode");
    expect(paths).toContain("hsn");
    expect(paths).toContain("gstApplicability");
    expect(paths).toContain("taxabilityType");
    expect(paths).toContain("gstRate");
  });

  it("requires units and goods type for mocks when maintain stock is on", () => {
    const parsed = tempItemFormSchema.safeParse({
      ...TEMP_ITEM_FORM_DEFAULTS,
      skuName: "Mock SKU",
      isStockItem: true,
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const paths = parsed.error.issues.map((issue) => issue.path[0]);
    expect(paths).toContain("uom");
    expect(paths).toContain("itemType");
  });

  it("still requires HSN and GST when maintain stock is off", () => {
    const parsed = itemFormSchema.safeParse({
      ...ITEM_FORM_DEFAULTS,
      skuName: "Site visit",
      isStockItem: false,
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const paths = parsed.error.issues.map((issue) => issue.path[0]);
    expect(paths).toContain("hsn");
    expect(paths).toContain("gstApplicability");
    expect(paths).toContain("taxabilityType");
    expect(paths).toContain("gstRate");
    expect(paths).not.toContain("uom");
  });
});