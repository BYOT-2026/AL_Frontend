import { describe, expect, it } from "vitest";

import { toLeadCreateRequest } from "@/features/lead/model/lead-form-mappers";

describe("toLeadCreateRequest", () => {
  it("omits country when not set on the form", () => {
    expect(
      toLeadCreateRequest({
        name: "Acme",
        phone: "9845012345",
        email: "",
        address: "",
        gstin: "",
        state: "",
        pincode: "",
        country: "",
        gstType: "",
        pan: "",
      }).country
    ).toBeNull();
  });

  it("maps India country selection to the API", () => {
    expect(
      toLeadCreateRequest({
        name: "Acme",
        phone: "9845012345",
        email: "",
        address: "",
        gstin: "",
        state: "Karnataka",
        pincode: "",
        country: "India",
        gstType: "",
        pan: "",
      }).country
    ).toBe("India");
  });
});