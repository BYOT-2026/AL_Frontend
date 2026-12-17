import { describe, expect, it } from "vitest";

import { TEMP_ITEM_FORM_DEFAULTS } from "@/features/temp-item/model/temp-item-form.schema";
import {
  tempItemFormHasAdditionalSectionValues,
  tempItemFormHasMediaValues,
  tempItemFormHasOptionalValues,
} from "@/features/temp-item/model/temp-item-form-helpers";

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

  it("is false when only description is set", () => {
    expect(
      tempItemFormHasOptionalValues({
        ...TEMP_ITEM_FORM_DEFAULTS,
        description: "Notes",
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

describe("tempItemFormHasMediaValues", () => {
  it("is true when description or image is present", () => {
    expect(
      tempItemFormHasMediaValues({
        ...TEMP_ITEM_FORM_DEFAULTS,
        description: "Spec",
      })
    ).toBe(true);
  });
});

describe("tempItemFormHasAdditionalSectionValues", () => {
  it("opens when optional or media fields have values", () => {
    expect(
      tempItemFormHasAdditionalSectionValues({
        ...TEMP_ITEM_FORM_DEFAULTS,
        description: "Notes",
      })
    ).toBe(true);
  });
});