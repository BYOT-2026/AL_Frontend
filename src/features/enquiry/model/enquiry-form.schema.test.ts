import { describe, expect, it } from "vitest";

import {
  createEmptyEnquiryLine,
  enquirySubmitFormSchema,
  ENQUIRY_FORM_DEFAULTS,
  toCatalogItemKey,
} from "@/features/enquiry/model/enquiry-form.schema";

describe("enquirySubmitFormSchema", () => {
  const validBase = {
    ...ENQUIRY_FORM_DEFAULTS,
    partyValue: "customer:11111111-1111-4111-8111-111111111111",
    mobile: "9876543210",
    salesExecutiveId: "22222222-2222-4222-8222-222222222222",
    lines: [
      {
        ...createEmptyEnquiryLine(),
        catalogItemKey: toCatalogItemKey(
          "item",
          "33333333-3333-4333-8333-333333333333"
        ),
        qty: "2",
        serverLineId: "44444444-4444-4444-8444-444444444444",
      },
    ],
  };

  it("rejects zero quantity on submit", () => {
    const result = enquirySubmitFormSchema.safeParse({
      ...validBase,
      lines: [{ ...validBase.lines[0], qty: "0" }],
    });
    expect(result.success).toBe(false);
  });

  it("accepts positive quantity on submit", () => {
    const result = enquirySubmitFormSchema.safeParse(validBase);
    expect(result.success).toBe(true);
  });
});