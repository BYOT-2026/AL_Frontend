import { describe, expect, it } from "vitest";

import {
  formatQuotationStatus,
  isQuotationCancelledStatus,
  isQuotationDraftStatus,
  isQuotationSubmittedStatus,
} from "@/features/quotation/model/format-quotation-status";

describe("formatQuotationStatus", () => {
  it("maps converted to Submitted like enquiry", () => {
    expect(formatQuotationStatus("converted")).toBe("Submitted");
    expect(formatQuotationStatus("CONVERTED")).toBe("Submitted");
  });

  it("maps draft and submitted", () => {
    expect(formatQuotationStatus("draft")).toBe("Draft");
    expect(formatQuotationStatus("submitted")).toBe("Submitted");
  });

  it("maps cancelled", () => {
    expect(formatQuotationStatus("cancelled")).toBe("Cancelled");
    expect(formatQuotationStatus("canceled")).toBe("Cancelled");
  });
});

describe("quotation status helpers", () => {
  it("draft vs submitted", () => {
    expect(isQuotationDraftStatus("draft")).toBe(true);
    expect(isQuotationDraftStatus("converted")).toBe(false);
    expect(isQuotationSubmittedStatus("converted")).toBe(true);
    expect(isQuotationSubmittedStatus("submitted")).toBe(true);
    expect(isQuotationCancelledStatus("cancelled")).toBe(true);
    expect(isQuotationCancelledStatus("draft")).toBe(false);
  });
});