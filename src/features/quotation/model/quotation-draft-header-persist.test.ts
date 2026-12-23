import { describe, expect, it } from "vitest";

import { quotationDraftReferencePatch } from "@/features/quotation/model/quotation-draft-header-persist";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";

describe("quotationDraftReferencePatch", () => {
  it("saves the new customer phone with the header change", () => {
    expect(
      quotationDraftReferencePatch(
        { mobileNumber: "9848625353", referredBy: "Walk-in" },
        {
          ...QUOTATION_HEADER_DEFAULTS,
          mobile: "9000000001",
          referredBy: "Walk-in",
        }
      )
    ).toEqual({ mobile_number: "9000000001" });
  });

  it("saves a referral-only edit without touching mobile", () => {
    expect(
      quotationDraftReferencePatch(
        { mobileNumber: "9848625353", referredBy: "Walk-in" },
        {
          ...QUOTATION_HEADER_DEFAULTS,
          mobile: "9848625353",
          referredBy: "Architect",
        }
      )
    ).toEqual({ referred_by: "Architect" });
  });

  it("returns null when phone and referral are unchanged", () => {
    expect(
      quotationDraftReferencePatch(
        { mobileNumber: "9848625353", referredBy: "Walk-in" },
        {
          ...QUOTATION_HEADER_DEFAULTS,
          mobile: "9848625353",
          referredBy: "Walk-in",
        }
      )
    ).toBeNull();
  });
});
