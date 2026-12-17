import { describe, expect, it } from "vitest";

import {
  quotationExportExcelTableBodyHorizontalAlign,
  quotationExportExcelTableHeaderHorizontalAlign,
} from "@/features/quotation/export/quotation-export-excel-table-style";

describe("quotation export excel table alignment", () => {
  it("left-aligns text columns and centers numeric columns in headers", () => {
    expect(quotationExportExcelTableHeaderHorizontalAlign("Item")).toBe("left");
    expect(quotationExportExcelTableHeaderHorizontalAlign("Amount")).toBe(
      "center"
    );
    expect(quotationExportExcelTableHeaderHorizontalAlign("GST value")).toBe(
      "center"
    );
  });

  it("centers body numerics and left-aligns grand total label", () => {
    expect(
      quotationExportExcelTableBodyHorizontalAlign("Price", "2000")
    ).toBe("center");
    expect(
      quotationExportExcelTableBodyHorizontalAlign("Item", "Grand total")
    ).toBe("left");
  });
});