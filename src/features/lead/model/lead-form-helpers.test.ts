import { describe, expect, it } from "vitest";

import { LEAD_FORM_DEFAULTS } from "@/features/lead/model/lead-form.schema";
import { leadFormHasOptionalValues } from "@/features/lead/model/lead-form-helpers";

describe("leadFormHasOptionalValues", () => {
  it("is false when only name and phone are set", () => {
    expect(
      leadFormHasOptionalValues({
        ...LEAD_FORM_DEFAULTS,
        name: "Acme",
        phone: "9845012345",
      })
    ).toBe(false);
  });

  it("is false when only the default India country is present", () => {
    expect(
      leadFormHasOptionalValues({
        ...LEAD_FORM_DEFAULTS,
        name: "Acme",
        phone: "9845012345",
        country: "India",
      })
    ).toBe(false);
  });

  it("is true when an optional field has a value", () => {
    expect(
      leadFormHasOptionalValues({
        ...LEAD_FORM_DEFAULTS,
        name: "Acme",
        phone: "9845012345",
        email: "a@b.com",
      })
    ).toBe(true);
  });
});