import { describe, expect, it } from "vitest";

import { quotationExportExcelColumnWidthForText } from "@/features/quotation/export/quotation-export-excel-column-width";

describe("quotationExportExcelColumnWidthForText", () => {
  it("scales column width with longer cell text", () => {
    const short = quotationExportExcelColumnWidthForText("Qty");
    const long = quotationExportExcelColumnWidthForText(
      "This is a much longer item description for export"
    );
    expect(long).toBeGreaterThan(short);
  });
});