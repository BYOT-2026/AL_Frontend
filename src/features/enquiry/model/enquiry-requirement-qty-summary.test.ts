import { describe, expect, it } from "vitest";

import { createEmptyEnquiryLine } from "@/features/enquiry/model/enquiry-form.schema";
import { summarizeEnquiryRequirementQty } from "@/features/enquiry/model/enquiry-requirement-qty-summary";

describe("summarizeEnquiryRequirementQty", () => {
  it("counts a user-mapped line as matched even when matchingStatus lags", () => {
    const summary = summarizeEnquiryRequirementQty([
      {
        ...createEmptyEnquiryLine(),
        extractedItemName: "Panel",
        extractedQty: "5",
        matchingStatus: "unmatched",
        catalogItemKey: "item:33333333-3333-4333-8333-333333333333",
        qty: "5",
      },
      {
        ...createEmptyEnquiryLine(),
        extractedItemName: "Cable",
        extractedQty: "10",
        matchingStatus: "unmatched",
        qty: "10",
      },
    ]);

    expect(summary.matchedItemCount).toBe(1);
    expect(summary.unmatchedItemCount).toBe(1);
    expect(summary.totalItemCount).toBe(1);
    expect(summary.requirementQty).toBe("5");
    expect(summary.excludedQty).toBe("10");
  });

  it("does not round large qty totals through JavaScript number", () => {
    const huge = "9999999999999999999";
    const summary = summarizeEnquiryRequirementQty([
      {
        ...createEmptyEnquiryLine(),
        catalogItemKey: "item:33333333-3333-4333-8333-333333333333",
        qty: huge,
      },
    ]);
    expect(summary.requirementQty).toBe(huge);
  });
});