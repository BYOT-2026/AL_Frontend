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
        gstin: "",
        billingAddress: "",
        deliveryAddress: "",
        status: "active",
      })
    ).toEqual({
      name: "Acme Corp",
      phone: "9845012345",
      email: null,
      address: "12 MG Road",
      gstin: null,
      billing_address: null,
      delivery_address: null,
    });
  });
});