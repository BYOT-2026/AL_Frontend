import { describe, expect, it } from "vitest";

import {
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  quotationDownloadFormSchema,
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

  it("surfaces accessory tagging when a service line item is selected", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = "item:00000000-0000-4000-8000-000000000002";
    line.maintainStock = false;
    line.qty = "1";
    line.unitPrice = "500";
    const parsed = quotationSaveFormSchema.safeParse(minimalSaveForm([line]));
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(quotationSaveValidationToastMessage(parsed.error)).toBe(
      "Tag at least one accessory"
    );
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

  it('requires an item on a blank row above another filled row', () => {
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