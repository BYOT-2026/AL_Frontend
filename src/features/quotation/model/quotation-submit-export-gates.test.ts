import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  type QuotationFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import {
  validateQuotationDownload,
  validateQuotationSubmit,
  validateQuotationSubmitAndExport,
} from "@/features/quotation/model/quotation-submit-export-gates";

const itemId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

function validForm(
  line: ReturnType<typeof createEmptyQuotationLine>,
  enableSplit = false
): QuotationFormValues {
  return {
    enableSplit,
    termsAndConditions: "",
    reason: "",
    lines: [line],
  };
}

describe("validateQuotationSubmitAndExport", () => {
  const hintsWithGst = buildQuotationCatalogHints(
    [
      {
        id: itemId,
        skuName: "Lamp",
        gstRate: "18",
      } as Parameters<typeof buildQuotationCatalogHints>[0][number],
    ],
    []
  );

  const hintsWithoutGst = buildQuotationCatalogHints(
    [
      {
        id: itemId,
        skuName: "Lamp",
        gstRate: null,
      } as Parameters<typeof buildQuotationCatalogHints>[0][number],
    ],
    []
  );

  it("blocks download with download-specific split balance copy", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "10";
    line.unitPrice = "100";
    const split = createEmptyQuotationSplitLine();
    split.splitKey = "A";
    split.splitQty = "4";
    line.splits = [split];

    const result = validateQuotationDownload({
      formValues: validForm(line, true),
      enableGstBreakdown: false,
      catalogHints: hintsWithGst,
      catalogTempItems: [],
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toBe(
      "Split balance must be zero before downloading"
    );
  });

  it("blocks when GST breakdown is on and a line item has no GST rate", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "1";
    line.unitPrice = "100";

    const result = validateQuotationSubmitAndExport({
      formValues: validForm(line),
      enableGstBreakdown: true,
      catalogHints: hintsWithoutGst,
      catalogTempItems: [],
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toContain("item master");
  });

  it("uses download copy when GST breakdown is on during download", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "1";
    line.unitPrice = "100";

    const result = validateQuotationDownload({
      formValues: validForm(line),
      enableGstBreakdown: true,
      catalogHints: hintsWithoutGst,
      catalogTempItems: [],
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toContain("downloading");
  });

  it("passes when GST breakdown is on and every line has a catalog GST rate", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "1";
    line.unitPrice = "100";

    const result = validateQuotationSubmitAndExport({
      formValues: validForm(line),
      enableGstBreakdown: true,
      catalogHints: hintsWithGst,
      catalogTempItems: [],
    });

    expect(result.ok).toBe(true);
  });

  it("blocks submit when party is still a lead", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "1";
    line.unitPrice = "100";

    const result = validateQuotationSubmit({
      formValues: validForm(line),
      enableGstBreakdown: false,
      catalogHints: hintsWithGst,
      catalogTempItems: [],
      partyValue: `lead:${itemId}`,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toContain("lead to a customer");
  });

  it("blocks submit when a line uses a mock catalog key", () => {
    const mockId = "bbbbbbbb-cccc-dddd-eeee-ffffffffffff";
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("temp", mockId);
    line.qty = "1";
    line.unitPrice = "50";

    const result = validateQuotationSubmit({
      formValues: validForm(line),
      enableGstBreakdown: false,
      catalogHints: hintsWithGst,
      catalogTempItems: [],
      partyValue: `customer:${itemId}`,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toContain("mocks to items");
  });

  it("skips GST check when breakdown is off", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    line.qty = "1";
    line.unitPrice = "100";

    const result = validateQuotationSubmitAndExport({
      formValues: validForm(line),
      enableGstBreakdown: false,
      catalogHints: hintsWithoutGst,
      catalogTempItems: [],
    });

    expect(result.ok).toBe(true);
  });
});