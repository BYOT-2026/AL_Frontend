import { describe, expect, it } from "vitest";

import type { QuotationExportTableRow } from "@/features/quotation/model/quotation-export-document";
import {
  buildQuotationExportGrandTotalCells,
  QUOTATION_EXPORT_GRAND_TOTAL_LABEL,
  sumQuotationExportMoneyColumn,
} from "@/features/quotation/model/quotation-export-grand-totals";

describe("quotation export grand totals", () => {
  const dataRows: QuotationExportTableRow[] = [
    { cells: ["A", "", "1", "100", "1000", "5%", "47.62", "", ""], imageUrl: null },
    { cells: ["B", "", "2", "200", "2000", "18%", "305.08", "", ""], imageUrl: null },
  ];

  it("sums amount and GST value columns", () => {
    expect(sumQuotationExportMoneyColumn(dataRows, 4)).toBe("3000");
    expect(sumQuotationExportMoneyColumn(dataRows, 6)).toBe("352.7");
  });

  it("builds a grand total row aligned to column headers", () => {
    const headers = [
      "Item",
      "Description",
      "Qty",
      "Price",
      "Amount",
      "GST rate",
      "GST value",
      "Remarks",
      "Image",
    ] as const;
    const cells = buildQuotationExportGrandTotalCells(headers, dataRows, {
      labelColumnHeader: "Item",
      sumColumnHeaders: ["Amount", "GST value"],
    });
    expect(cells[0]).toBe(QUOTATION_EXPORT_GRAND_TOTAL_LABEL);
    expect(cells[4]).toBe("3000");
    expect(cells[6]).toBe("352.7");
    expect(cells[5]).toBe("");
  });
});