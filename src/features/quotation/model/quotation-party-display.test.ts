import { describe, expect, it } from "vitest";

import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";
import { resolveQuotationPartyDisplayName } from "@/features/quotation/model/quotation-party-display";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const customerId = "550e8400-e29b-41d4-a716-446655440000";
const partyOptions: EnquiryPartyOption[] = [
  {
    value: `customer:${customerId}`,
    label: "Sunrise Electricals",
    mobile: "9876543210",
    typeLabel: "Customer",
  },
];

const quotationDetailStub = {
  customerId,
  leadId: null,
  refName: "161226YA002",
} as Pick<
  QuotationDetailModel,
  "customerId" | "leadId" | "refName"
>;

describe("resolveQuotationPartyDisplayName", () => {
  it("uses customer master label from ids, not ref_name", () => {
    expect(
      resolveQuotationPartyDisplayName({
        header: QUOTATION_HEADER_DEFAULTS,
        detail: quotationDetailStub as QuotationDetailModel,
        enquiry: {
          refName: "161226YA002",
          leadName: null,
          customerName: null,
          customerId,
          leadId: null,
        } as never,
        partyOptions,
      })
    ).toBe("Sunrise Electricals");
  });

  it("prefers denormalized customer_name from enquiry", () => {
    expect(
      resolveQuotationPartyDisplayName({
        header: QUOTATION_HEADER_DEFAULTS,
        detail: null,
        enquiry: {
          refName: "161226YA002",
          leadName: null,
          customerName: "From API",
          customerId,
          leadId: null,
        } as never,
        partyOptions,
      })
    ).toBe("From API");
  });
});