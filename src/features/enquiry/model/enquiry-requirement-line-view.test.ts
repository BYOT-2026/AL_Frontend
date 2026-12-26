import { describe, expect, it } from "vitest";

import {
  enquiryLinesShowExtractColumns,
  viewEnquiryRequirementLine,
} from "@/features/enquiry/model/enquiry-requirement-line-view";
import { createEmptyEnquiryLine } from "@/features/enquiry/model/enquiry-form.schema";

describe("viewEnquiryRequirementLine", () => {
  it("treats missing catalog match as unmatched when extracted text exists", () => {
    const view = viewEnquiryRequirementLine({
      ...createEmptyEnquiryLine(),
      extractedItemName: "Panel 24W",
      extractedQty: "3",
      matchingStatus: "unmatched",
    });
    expect(view.isUnmatched).toBe(true);
    expect(view.lineMatchStatus).toBe("unmatched");
    expect(view.extractedQty).toBe("3");
  });

  it("shows manual entry when item and qty have no extracted requirement text", () => {
    const view = viewEnquiryRequirementLine({
      ...createEmptyEnquiryLine(),
      serverLineId: "55555555-5555-4555-8555-555555555555",
      matchingStatus: "matched",
      catalogItemKey: "item:33333333-3333-4333-8333-333333333333",
      qty: "12",
    });
    expect(view.extractedName).toBe("");
    expect(view.lineMatchStatus).toBe("manual");
    expect(view.isUnmatched).toBe(false);
  });

  it("shows manual entry immediately on a newly added empty row", () => {
    const view = viewEnquiryRequirementLine(createEmptyEnquiryLine());
    expect(view.lineMatchStatus).toBe("manual");
    expect(view.isUnmatched).toBe(false);
  });

  it("shows matched when user maps an item despite stale matchingStatus", () => {
    const view = viewEnquiryRequirementLine({
      ...createEmptyEnquiryLine(),
      extractedItemName: "Panel 24W",
      matchingStatus: "unmatched",
      catalogItemKey: "item:33333333-3333-4333-8333-333333333333",
    });
    expect(view.isUnmatched).toBe(false);
    expect(view.lineMatchStatus).toBe("matched");
  });
});

describe("enquiryLinesShowExtractColumns", () => {
  it("hides extract columns for manual catalog lines without extracted text", () => {
    expect(
      enquiryLinesShowExtractColumns([
        createEmptyEnquiryLine(),
        {
          ...createEmptyEnquiryLine(),
          matchingStatus: "matched",
          catalogItemKey: "item:11111111-1111-4111-8111-111111111111",
          qty: "100",
        },
      ])
    ).toBe(false);
  });

  it("shows extract columns when a line has extracted requirement text", () => {
    expect(
      enquiryLinesShowExtractColumns([
        {
          ...createEmptyEnquiryLine(),
          extractedItemName: "Panel 24W",
          extractedQty: "3",
        },
      ])
    ).toBe(true);
  });
});