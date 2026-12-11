import { describe, expect, it } from "vitest";

import { TEMP_ITEM_FORM_DEFAULTS } from "@/features/temp-item/model/temp-item-form.schema";
import { tempItemFormHasOptionalValues } from "@/features/temp-item/model/temp-item-form-helpers";

describe("tempItemFormHasOptionalValues", () => {
  it("is false when only required-style fields are set", () => {
    expect(
      tempItemFormHasOptionalValues({
        ...TEMP_ITEM_FORM_DEFAULTS,
        skuName: "Widget",
        uom: "PCS",
        itemType: "product",
      })
    ).toBe(false);
  });

  it("is true when optional catalog fields have values", () => {
    expect(
      tempItemFormHasOptionalValues({
        ...TEMP_ITEM_FORM_DEFAULTS,
        skuName: "Widget",
        hsn: "9405",
      })
    ).toBe(true);
  });
});