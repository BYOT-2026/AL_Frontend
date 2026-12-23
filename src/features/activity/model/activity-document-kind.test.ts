import { describe, expect, it } from "vitest";

import { activityTimelineUnsavedDescription } from "@/features/activity/model/activity-document-kind";

describe("activityTimelineUnsavedDescription", () => {
  it("uses quotation copy for quotations", () => {
    expect(activityTimelineUnsavedDescription("quotation")).toBe(
      "Save this quotation before logging an interaction or scheduling a follow-up."
    );
  });

  it("uses enquiry copy for enquiries", () => {
    expect(activityTimelineUnsavedDescription("enquiry")).toBe(
      "Save this enquiry before logging an interaction or scheduling a follow-up."
    );
  });

  it("uses sales order copy for sales orders", () => {
    expect(activityTimelineUnsavedDescription("sales-order")).toBe(
      "Save this sales order before logging an interaction or scheduling a follow-up."
    );
  });

  it("uses final order copy for final orders", () => {
    expect(activityTimelineUnsavedDescription("final-order")).toBe(
      "Save this final order before logging an interaction or scheduling a follow-up."
    );
  });
});
