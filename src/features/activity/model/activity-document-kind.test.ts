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
});