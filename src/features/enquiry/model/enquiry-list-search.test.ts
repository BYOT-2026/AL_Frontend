import { describe, expect, it } from "vitest";

import { enquiryMatchesListSearch } from "@/features/enquiry/model/enquiry-list-search";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";

const baseRow = {
  id: "enq-1",
  enquiryNumber: "enq-26-27-010",
  enquiryDate: "2026-12-15",
  status: "draft",
  referredBy: null,
  reason: null,
  referenceId: "ref-1",
  refName: null,
  salesExecutive: "user-1",
  salesExecutiveName: "Adarsh Acharya",
  backupExecutive: null,
  backupExecutiveNames: null,
  leadId: null,
  leadName: "Rahul Varma",
  customerId: null,
  customerName: null,
  mobileNumber: "9666987272",
  isPosSale: null,
  createdAt: "2026-12-15T00:00:00Z",
  updatedAt: "2026-12-15T00:00:00Z",
} satisfies Enquiry;

describe("enquiryMatchesListSearch", () => {
  it("matches enquiry number, party, mobile, executive, and status labels", () => {
    expect(enquiryMatchesListSearch(baseRow, "enq-26-27")).toBe(true);
    expect(enquiryMatchesListSearch(baseRow, "rahul")).toBe(true);
    expect(enquiryMatchesListSearch(baseRow, "9666987272")).toBe(true);
    expect(enquiryMatchesListSearch(baseRow, "adarsh")).toBe(true);
    expect(enquiryMatchesListSearch(baseRow, "draft")).toBe(true);
  });

  it("requires every token to match", () => {
    expect(enquiryMatchesListSearch(baseRow, "rahul draft")).toBe(true);
    expect(enquiryMatchesListSearch(baseRow, "rahul cancelled")).toBe(false);
  });
});