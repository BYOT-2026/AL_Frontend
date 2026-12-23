import { describe, expect, it } from "vitest";

import {
  isQuotationPaymentKind,
  quotationIsCreditedFromPaymentKind,
} from "@/features/quotation/model/quotation-credit-advance";

describe("quotation credit or advance", () => {
  it("maps credit to is_credited true and advance to false", () => {
    expect(quotationIsCreditedFromPaymentKind("credit")).toBe(true);
    expect(quotationIsCreditedFromPaymentKind("advance")).toBe(false);
  });

  it("accepts only credit or advance", () => {
    expect(isQuotationPaymentKind("credit")).toBe(true);
    expect(isQuotationPaymentKind("advance")).toBe(true);
    expect(isQuotationPaymentKind("credited")).toBe(false);
    expect(isQuotationPaymentKind("")).toBe(false);
  });
});
