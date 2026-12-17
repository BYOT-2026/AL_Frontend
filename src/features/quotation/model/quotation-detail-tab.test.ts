import { describe, expect, it } from "vitest";

import {
  parseQuotationDetailTab,
  quotationDetailTabQuery,
} from "@/features/quotation/model/quotation-detail-tab";

describe("parseQuotationDetailTab", () => {
  it("defaults to details and builds query for other tabs", () => {
    expect(parseQuotationDetailTab(null)).toBe("details");
    expect(parseQuotationDetailTab("quotation")).toBe("quotation");
    expect(parseQuotationDetailTab("activity")).toBe("activity");
    expect(parseQuotationDetailTab("ledgers")).toBe("ledgers");
    expect(quotationDetailTabQuery("quotation")).toBe("?tab=quotation");
    expect(quotationDetailTabQuery("activity")).toBe("?tab=activity");
    expect(quotationDetailTabQuery("details")).toBe("");
    expect(
      quotationDetailTabQuery("activity", {
        activityId: "11111111-1111-4111-8111-111111111111",
      })
    ).toBe(
      "?tab=activity&activityId=11111111-1111-4111-8111-111111111111"
    );
  });
});