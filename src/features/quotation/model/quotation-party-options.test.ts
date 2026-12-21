import { describe, expect, it } from "vitest";

import type { Customer } from "@/features/customer/model/customer.types";
import type { Lead } from "@/features/lead/model/lead.types";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";
import { quotationPartyOptionsWithSelectionContext } from "@/features/quotation/model/quotation-party-options";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const customerId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const leadId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const customer: Customer = {
  id: customerId,
  companyId: "11111111-1111-4111-8111-111111111111",
  leadId: null,
  name: "Acme Corp",
  phone: "9000000001",
  email: null,
  address: null,
  gstin: null,
  state: null,
  pincode: null,
  country: null,
  gstType: null,
  pan: null,
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

const convertedLead: Lead = {
  id: leadId,
  companyId: "11111111-1111-4111-8111-111111111111",
  name: "Sharada",
  phone: "9848625353",
  email: null,
  address: null,
  gstin: null,
  state: null,
  pincode: null,
  country: null,
  gstType: null,
  pan: null,
  status: "converted",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("quotationPartyOptionsWithSelectionContext", () => {
  it("includes header customer when only active options are listed", () => {
    const options = quotationPartyOptionsWithSelectionContext({
      activeOptions: [],
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        partyValue: `customer:${customerId}`,
        mobile: customer.phone,
        partyTypeLabel: "Customer",
      },
      customers: [customer],
      leads: [],
    });

    expect(options).toEqual([
      {
        value: `customer:${customerId}`,
        label: "Acme Corp",
        mobile: "9000000001",
        typeLabel: "Customer",
      },
    ]);
  });

  it("includes detail lead by name when lead is not in active list", () => {
    const detail = {
      leadId,
      leadName: "Sharada",
      customerId: null,
      mobileNumber: "9848625353",
    } as QuotationDetailModel;

    const options = quotationPartyOptionsWithSelectionContext({
      activeOptions: [],
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        partyValue: `lead:${leadId}`,
        partyTypeLabel: "Lead",
      },
      detail,
      customers: [customer],
      leads: [convertedLead],
    });

    expect(options.some((row) => row.value === `lead:${leadId}`)).toBe(true);
    expect(options.find((row) => row.value === `lead:${leadId}`)?.label).toBe(
      "Sharada"
    );
  });
});