import { describe, expect, it } from "vitest";

import {
  createEmptyEnquiryLine,
  ENQUIRY_DUPLICATE_ITEM_MESSAGE,
  enquiryFormSchema,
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

  it("rejects the same catalog item on two lines", () => {
    const duplicate = {
      ...validBase,
      lines: [
        validBase.lines[0],
        {
          ...createEmptyEnquiryLine(),
          catalogItemKey: validBase.lines[0]?.catalogItemKey,
          qty: "1",
        },
      ],
    };
    const saved = enquiryFormSchema.safeParse(duplicate);
    expect(saved.success).toBe(false);
    if (saved.success) return;
    expect(saved.error.issues[0]?.message).toBe(ENQUIRY_DUPLICATE_ITEM_MESSAGE);
    expect(enquirySubmitFormSchema.safeParse(duplicate).success).toBe(false);
  });

  it("rejects the same mock item on two lines", () => {
    const mockKey = toCatalogItemKey(
      "temp",
      "55555555-5555-4555-8555-555555555555"
    );
    const duplicate = {
      ...validBase,
      lines: [
        { ...createEmptyEnquiryLine(), catalogItemKey: mockKey, qty: "2" },
        { ...createEmptyEnquiryLine(), catalogItemKey: mockKey, qty: "1" },
      ],
    };
    const saved = enquiryFormSchema.safeParse(duplicate);
    expect(saved.success).toBe(false);
    if (saved.success) return;
    expect(saved.error.issues[0]?.message).toBe(ENQUIRY_DUPLICATE_ITEM_MESSAGE);
    expect(enquirySubmitFormSchema.safeParse(duplicate).success).toBe(false);
  });
});
