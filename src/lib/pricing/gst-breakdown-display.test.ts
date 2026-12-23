import { describe, expect, it } from "vitest";

import { lineGstBreakdownForDisplay } from "@/lib/pricing/gst-breakdown-display";

describe("lineGstBreakdownForDisplay", () => {
  it("extracts GST from an inclusive line amount", () => {
    expect(lineGstBreakdownForDisplay("100", "5")).toEqual({
      gstRate: "5%",
      gstValue: "4.76",
    });
    expect(lineGstBreakdownForDisplay("1000.00", "18.00")).toEqual({
      gstRate: "18%",
      gstValue: "152.54",
    });
  });

  it("returns dashes when rate is missing", () => {
    expect(lineGstBreakdownForDisplay("1000", null)).toEqual({
      gstRate: "—",
      gstValue: "—",
    });
  });
});
