import { describe, expect, it } from "vitest";

import { leadToCustomerFormValues } from "@/features/lead/model/lead-to-customer-form";
import { toCustomerCreateRequest } from "@/features/customer/model/customer-form-mappers";

const sampleLead = {
  id: "01a25a24-219c-7c2e-970f-c4a92d189ed9",
  companyId: "01a25a24-219c-7c2e-970f-c4a92d189ed8",
  name: "Acme",
  phone: "9900000000",
  email: "a@acme.test",
  address: "MG Road",
  gstin: "29AAAAA0000A1Z5",
  state: "Karnataka",
  pincode: "560001",
  country: "India",
  gstType: "regular" as const,
  pan: null,
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("leadToCustomerFormValues", () => {
  it("prefills customer form and sets leadId for conversion POST", () => {
    const form = leadToCustomerFormValues(sampleLead);
    const wire = toCustomerCreateRequest(form);
    expect(wire.lead_id).toBe(sampleLead.id);
    expect(wire.name).toBe("Acme");
    expect(wire.phone).toBe("9900000000");
  });
});