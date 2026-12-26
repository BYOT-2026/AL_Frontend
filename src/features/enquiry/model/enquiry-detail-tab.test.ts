import { describe, expect, it } from "vitest";

import {
  enquiryDetailTabQuery,
  parseEnquiryDetailTab,
} from "@/features/enquiry/model/enquiry-detail-tab";

describe("parseEnquiryDetailTab", () => {
  it("defaults to details and builds query for other tabs", () => {
    expect(parseEnquiryDetailTab(null)).toBe("details");
    expect(parseEnquiryDetailTab("requirements")).toBe("requirements");
    expect(enquiryDetailTabQuery("requirements")).toBe("?tab=requirements");
    expect(enquiryDetailTabQuery("details")).toBe("");
    expect(
      enquiryDetailTabQuery("activity", {
        activityId: "11111111-1111-4111-8111-111111111111",
      })
    ).toBe(
      "?tab=activity&activityId=11111111-1111-4111-8111-111111111111"
    );
    expect(enquiryDetailTabQuery("requirements", { draft: "abc-123" })).toBe(
      "?tab=requirements&draft=abc-123"
    );
    expect(enquiryDetailTabQuery("details", { draft: "abc-123" })).toBe(
      "?draft=abc-123"
    );
  });
});