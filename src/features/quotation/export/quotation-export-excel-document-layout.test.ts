import { describe, expect, it } from "vitest";

import { splitQuotationExportAddressLines } from "@/features/quotation/export/quotation-export-excel-document-layout";

describe("splitQuotationExportAddressLines", () => {
  it("splits comma-separated addresses into multiple lines", () => {
    const lines = splitQuotationExportAddressLines(
      "Phillips Smart Light Hub, Plot no 799, Madhapur, Hyderabad - 500081"
    );
    expect(lines.length).toBeGreaterThan(1);
  });

  it("keeps short addresses on one line", () => {
    expect(splitQuotationExportAddressLines("12 Market Road")).toEqual([
      "12 Market Road",
    ]);
  });
});