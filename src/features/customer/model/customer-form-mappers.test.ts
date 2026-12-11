import { describe, expect, it } from "vitest";

import { toCustomerCreateRequest } from "@/features/customer/model/customer-form-mappers";

describe("toCustomerCreateRequest", () => {
  it("maps form values to the OpenAPI create body", () => {
    expect(
      toCustomerCreateRequest({
        name: "Acme Corp",
        phone: "9845012345",
        email: "",
        address: "12 MG Road",
        gstin: "29AAAAA0000A1Z5",
        state: "Karnataka",
        pincode: "560001",
        country: "India",
        gstType: "regular",
        pan: "",
        status: "active",
      })
    ).toEqual({
      name: "Acme Corp",
      phone: "9845012345",
      email: null,
      address: "12 MG Road",
      gstin: "29AAAAA0000A1Z5",
      state: "Karnataka",
      pincode: "560001",
      country: "India",
      gst_type: "regular",
      pan: null,
    });
  });
});