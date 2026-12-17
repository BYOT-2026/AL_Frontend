import { describe, expect, it } from "vitest";

import type { Customer } from "@/features/customer/model/customer.types";
import {
  quotationExportPartyMobileFromDetails,
  resolveQuotationExportParty,
} from "@/features/quotation/model/quotation-export-party";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";

const customerId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

const customer = {
  id: customerId,
  name: "Yashwanth",
  phone: "9999999999",
  address: "Party address",
  gstType: null,
  gstin: null,
} as Customer;

describe("quotationExportPartyMobileFromDetails", () => {
  it("prefers Details header mobile over customer master phone", () => {
    expect(
      quotationExportPartyMobileFromDetails({
        header: { ...QUOTATION_HEADER_DEFAULTS, mobile: "3982759817" },
        detail: { mobileNumber: "1111111111" } as Parameters<
          typeof quotationExportPartyMobileFromDetails
        >[0]["detail"],
      })
    ).toBe("3982759817");
  });
});

describe("resolveQuotationExportParty", () => {
  it("does not fall back to customer master phone when header mobile is set", () => {
    const party = resolveQuotationExportParty({
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        partyValue: `customer:${customerId}`,
        mobile: "3982759817",
      },
      partyDisplayName: "Yashwanth",
      customers: [customer],
      leads: [],
    });
    expect(party.mobile).toBe("3982759817");
  });

  it("uses detail mobile when header mobile is empty", () => {
    const party = resolveQuotationExportParty({
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        partyValue: `customer:${customerId}`,
        mobile: "",
      },
      partyDisplayName: "Yashwanth",
      detail: {
        customerId,
        mobileNumber: "3982759817",
      } as Parameters<typeof resolveQuotationExportParty>[0]["detail"],
      customers: [customer],
      leads: [],
    });
    expect(party.mobile).toBe("3982759817");
    expect(party.mobile).not.toBe(customer.phone);
  });
});