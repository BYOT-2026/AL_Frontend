import { describe, expect, it } from "vitest";

import {
  quotationExportPdfPrintColumnHeaders,
  quotationExportPdfTableSectionTitle,
  resolveQuotationExportPdfColumnWidthsPt,
} from "@/features/quotation/export/quotation-export-pdf-tables";
import { QUOTATION_EXPORT_PDF_MARGIN_X_PT } from "@/features/quotation/export/quotation-export-pdf-theme";
import { QUOTATION_EXPORT_IMAGE_COLUMN_HEADER } from "@/features/quotation/model/quotation-export-document";

describe("quotationExportPdfTableSectionTitle", () => {
  it("maps export table titles to customer-facing section names", () => {
    expect(quotationExportPdfTableSectionTitle("Combined")).toBe(
      "Proposed items"
    );
    expect(quotationExportPdfTableSectionTitle("Areawise")).toBe(
      "Area-wise allocation"
    );
  });
});

describe("quotationExportPdfPrintColumnHeaders", () => {
  it("renames columns for print and hides the image header label", () => {
    expect(
      quotationExportPdfPrintColumnHeaders([
        "Item",
        "Qty",
        "Price",
        "Amount",
        "Image",
      ])
    ).toEqual(["Item", "Qty.", "Unit price", "Line total", ""]);
  });
});

describe("resolveQuotationExportPdfColumnWidthsPt", () => {
  const a4ContentWidthPt = 595.28 - QUOTATION_EXPORT_PDF_MARGIN_X_PT * 2;
  const imageWidthPt = 52;

  it("keeps description and remarks wide on the combined GST table", () => {
    const headers = [
      "Item",
      "Description",
      "Qty",
      "Price",
      "Amount",
      "GST rate",
      "GST value",
      "Remarks",
      QUOTATION_EXPORT_IMAGE_COLUMN_HEADER,
    ] as const;

    const widths = resolveQuotationExportPdfColumnWidthsPt({
      columnHeaders: headers,
      contentWidthPt: a4ContentWidthPt,
      imageColumnWidthPt: imageWidthPt,
    });

    const total = widths.reduce((sum, width) => sum + width, 0);
    expect(total).toBeGreaterThanOrEqual(a4ContentWidthPt - 1);
    expect(total).toBeLessThanOrEqual(a4ContentWidthPt + 0.5);
    expect(widths[headers.indexOf("Description")]).toBeGreaterThanOrEqual(72);
    expect(widths[headers.indexOf("Remarks")]).toBeGreaterThanOrEqual(64);
  });

  it("still fills content width when description and image columns are off", () => {
    const headersCompact = [
      "Item",
      "Qty",
      "Price",
      "Amount",
      "Remarks",
    ] as const;

    const widths = resolveQuotationExportPdfColumnWidthsPt({
      columnHeaders: headersCompact,
      contentWidthPt: a4ContentWidthPt,
      imageColumnWidthPt: imageWidthPt,
    });

    const total = widths.reduce((sum, width) => sum + width, 0);
    expect(total).toBeGreaterThanOrEqual(a4ContentWidthPt - 1);
    expect(widths[headersCompact.indexOf("Item")]).toBeGreaterThan(78);
    expect(widths[headersCompact.indexOf("Remarks")]).toBeGreaterThan(96);
  });
});