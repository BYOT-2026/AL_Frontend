import { describe, expect, it } from "vitest";

import { quotationLineGstBreakdownForDisplay } from "@/features/quotation/model/quotation-gst-breakdown-display";

describe("quotationLineGstBreakdownForDisplay", () => {
  it("extracts GST from an inclusive line amount", () => {
    expect(quotationLineGstBreakdownForDisplay("100", "5")).toEqual({
      gstRate: "5%",
      gstValue: "4.76",
    });
    expect(
      quotationLineGstBreakdownForDisplay("1000.00", "18.00")
    ).toEqual({
      gstRate: "18%",
      gstValue: "152.54",
    });
  });

  it("returns dashes when rate is missing", () => {
    expect(quotationLineGstBreakdownForDisplay("1000", null)).toEqual({
      gstRate: "—",
      gstValue: "—",
    });
  });
});