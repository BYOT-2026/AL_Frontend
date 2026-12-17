import { describe, expect, it } from "vitest";

import { QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS } from "@/features/quotation/export/quotation-export-excel-image-layout";
import {
  EXCEL_IMAGE_SPAN_COLS,
  EXCEL_IMAGE_SPAN_ROWS,
  quotationExportExcelImageAnchorRange,
} from "@/features/quotation/export/quotation-export-excel";

describe("quotationExportExcelImageAnchorRange", () => {
  it("anchors each picture across two columns and five rows", () => {
    const range = quotationExportExcelImageAnchorRange({ col: 6, row: 14 });
    expect(range.tl).toEqual({ col: 6, row: 14 });
    expect(range.br).toEqual({
      col: 6 + EXCEL_IMAGE_SPAN_COLS,
      row: 14 + EXCEL_IMAGE_SPAN_ROWS,
    });
    expect(range.br.col - range.tl.col).toBe(EXCEL_IMAGE_SPAN_COLS);
    expect(range.br.row - range.tl.row).toBe(EXCEL_IMAGE_SPAN_ROWS);
  });
});