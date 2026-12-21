import { afterEach, describe, expect, it } from "vitest";

import {
  readQuotationGstBreakdownPreference,
  writeQuotationGstBreakdownPreference,
} from "@/features/quotation/model/quotation-gst-breakdown-preference";

const QUOTATION_ID = "00000000-0000-4000-8000-000000000001";

afterEach(() => {
  window.localStorage.clear();
});

describe("quotation GST breakdown preference", () => {
  it("defaults to false when nothing is stored", () => {
    expect(readQuotationGstBreakdownPreference(QUOTATION_ID)).toBe(false);
  });

  it("round-trips enableGstBreakdown", () => {
    writeQuotationGstBreakdownPreference(QUOTATION_ID, true);
    expect(readQuotationGstBreakdownPreference(QUOTATION_ID)).toBe(true);
    writeQuotationGstBreakdownPreference(QUOTATION_ID, false);
    expect(readQuotationGstBreakdownPreference(QUOTATION_ID)).toBe(false);
  });
});