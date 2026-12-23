import { describe, expect, it } from "vitest";

import {
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  quotationDownloadFormSchema,
  QUOTATION_DUPLICATE_ITEM_MESSAGE,
  quotationSaveFormSchema,
  quotationSaveValidationToastMessage,
  quotationSubmitFormSchema,
  sanitizeQuotationLinePriceInput,
  sanitizeQuotationLineQtyInput,
} from "@/features/quotation/model/quotation-form.schema";

function minimalSaveForm(
  lines: ReturnType<typeof createEmptyQuotationLine>[],
  enableSplit = false
) {
  return {
    enableSplit,
    termsAndConditions: "",
    reason: "",
    lines,
  };
}

describe("quotationSaveFormSchema", () => {
  it("requires Details-related issues separately from line pickers", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000001";
    line.qty = "1";
    line.unitPrice = "100";
    const parsed = quotationSaveFormSchema.safeParse(minimalSaveForm([line]));
    expect(parsed.success).toBe(true);
  });

  it("rejects the same catalog item on two lines", () => {
    const first = createEmptyQuotationLine();
    first.catalogItemKey = "item:00000000-0000-4000-8000-000000000001";
    first.qty = "1";
    first.unitPrice = "100";
    const second = createEmptyQuotationLine();
    second.catalogItemKey = "item:00000000-0000-4000-8000-000000000001";
    second.qty = "2";
    second.unitPrice = "100";
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([first, second])
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      QUOTATION_DUPLICATE_ITEM_MESSAGE
    );
  });

  it('shows "Select at least one item" only when no catalog key is chosen', () => {
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([createEmptyQuotationLine()])
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Select at least one item."
    );
  });

  it("saves and submits a priced service line without accessories", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000002";
    line.maintainStock = false;
    line.qty = "1";
    line.unitPrice = "500";
    const form = minimalSaveForm([line]);
    expect(quotationSaveFormSchema.safeParse(form).success).toBe(true);
    expect(quotationSubmitFormSchema.safeParse(form).success).toBe(true);
    expect(quotationDownloadFormSchema.safeParse(form).success).toBe(true);
  });

  it("surfaces unit price when item and qty are set", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000004";
    line.qty = "2";
    line.unitPrice = "";
    const parsed = quotationSaveFormSchema.safeParse(minimalSaveForm([line]));
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Enter unit price"
    );
  });

  it("surfaces item when qty is set without a catalog key", () => {
    const line = createEmptyQuotationLine();
    line.qty = "3";
    const parsed = quotationSaveFormSchema.safeParse(minimalSaveForm([line]));
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Select an item"
    );
  });

  it("requires an item on a blank row above another filled row", () => {
    const blank = createEmptyQuotationLine();
    const filled = createEmptyQuotationLine();
    filled.catalogItemKey = "item:00000000-0000-4000-8000-000000000005";
    filled.qty = "2";
    filled.unitPrice = "99";
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([blank, filled])
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Select an item"
    );
  });

  it("surfaces quantity when a stock line item is selected without qty", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000003";
    line.qty = "";
    line.unitPrice = "10";
    const parsed = quotationSaveFormSchema.safeParse(minimalSaveForm([line]));
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Enter quantity greater than zero"
    );
  });
});

describe("quotationSubmitFormSchema", () => {
  it("rejects draft save when the same split name is used twice on one item", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000011";
    line.qty = "2";
    line.unitPrice = "100";
    const splitA = createEmptyQuotationSplitLine();
    splitA.splitKey = "Kitchen";
    splitA.splitQty = "1";
    const splitB = createEmptyQuotationSplitLine();
    splitB.splitKey = "Kitchen";
    splitB.splitQty = "1";
    line.splits = [splitA, splitB];
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([line], true)
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Each split name can be used only once on an item"
    );
  });

  it("rejects draft save when one split exceeds the line quantity", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000008";
    line.qty = "2";
    line.unitPrice = "100";
    const split = createEmptyQuotationSplitLine();
    split.splitKey = "a1";
    split.splitQty = "3";
    line.splits = [split];
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([line], true)
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Split quantities exceed the line quantity"
    );
  });

  it("rejects draft save when several splits together exceed the line quantity", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000009";
    line.qty = "2";
    line.unitPrice = "100";
    const splitA = createEmptyQuotationSplitLine();
    splitA.splitKey = "a1";
    splitA.splitQty = "1";
    const splitB = createEmptyQuotationSplitLine();
    splitB.splitKey = "a2";
    splitB.splitQty = "2";
    line.splits = [splitA, splitB];
    const parsed = quotationSaveFormSchema.safeParse(
      minimalSaveForm([line], true)
    );
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Split quantities exceed the line quantity"
    );
  });

  it("allows draft save when split quantities equal the line quantity", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000010";
    line.qty = "2";
    line.unitPrice = "100";
    const split = createEmptyQuotationSplitLine();
    split.splitKey = "a1";
    split.splitQty = "2";
    line.splits = [split];
    expect(
      quotationSaveFormSchema.safeParse(minimalSaveForm([line], true)).success
    ).toBe(true);
  });

  it("allows save with non-zero split balance when split is enabled", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000001";
    line.qty = "10";
    line.unitPrice = "100";
    const split = createEmptyQuotationSplitLine();
    split.splitKey = "Floor A";
    split.splitQty = "4";
    line.splits = [split];
    const form = minimalSaveForm([line], true);

    expect(quotationSaveFormSchema.safeParse(form).success).toBe(true);
    const submitParsed = quotationSubmitFormSchema.safeParse(form);
    expect(submitParsed.success).toBe(false);
    if (submitParsed.success) return;
    expect(quotationSaveValidationToastMessage(submitParsed.error)).toBe(
      "Split balance must be zero before submitting"
    );
  });

  it("accepts submit when split quantities equal line quantity", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000002";
    line.qty = "10";
    line.unitPrice = "50";
    const splitA = createEmptyQuotationSplitLine();
    splitA.splitKey = "A";
    splitA.splitQty = "4";
    const splitB = createEmptyQuotationSplitLine();
    splitB.splitKey = "B";
    splitB.splitQty = "6";
    line.splits = [splitA, splitB];
    const form = minimalSaveForm([line], true);
    expect(quotationSubmitFormSchema.safeParse(form).success).toBe(true);
  });

  it("uses download copy for split balance on export gate schema", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000007";
    line.qty = "10";
    line.unitPrice = "100";
    const split = createEmptyQuotationSplitLine();
    split.splitKey = "Area";
    split.splitQty = "3";
    line.splits = [split];
    const form = minimalSaveForm([line], true);

    const parsed = quotationDownloadFormSchema.safeParse(form);
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Split balance must be zero before downloading"
    );
  });

  it("allows submit on unsplit lines when split mode is on", () => {
    const unsplit = createEmptyQuotationLine();
    unsplit.catalogItemKey = "item:00000000-0000-4000-8000-000000000005";
    unsplit.qty = "3";
    unsplit.unitPrice = "20";

    const splitLine = createEmptyQuotationLine();
    splitLine.catalogItemKey = "item:00000000-0000-4000-8000-000000000006";
    splitLine.qty = "10";
    splitLine.unitPrice = "40";
    const splitA = createEmptyQuotationSplitLine();
    splitA.splitKey = "A";
    splitA.splitQty = "4";
    const splitB = createEmptyQuotationSplitLine();
    splitB.splitKey = "B";
    splitB.splitQty = "6";
    splitLine.splits = [splitA, splitB];

    const form = minimalSaveForm([unsplit, splitLine], true);
    expect(quotationSubmitFormSchema.safeParse(form).success).toBe(true);
  });
});

describe("quotation line input sanitizers", () => {
  it("strips letters and symbols from qty", () => {
    expect(sanitizeQuotationLineQtyInput("12a.3b")).toBe("12.3");
    expect(sanitizeQuotationLineQtyInput("-5")).toBe("5");
  });

  it("strips letters and symbols from unit price", () => {
    expect(sanitizeQuotationLinePriceInput("₹1,234.56")).toBe("1234.56");
    expect(sanitizeQuotationLinePriceInput("10..9x")).toBe("10.9");
  });
});
