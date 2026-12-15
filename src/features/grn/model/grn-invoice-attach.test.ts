import { describe, expect, it } from "vitest";

import { resolveGrnInvoiceAttachMediaType } from "@/features/grn/model/grn-invoice-attach";

describe("resolveGrnInvoiceAttachMediaType", () => {
  it("resolves pdf and excel from extension when type is empty", () => {
    expect(
      resolveGrnInvoiceAttachMediaType({
        name: "invoice.pdf",
        type: "",
      })
    ).toBe("application/pdf");
    expect(
      resolveGrnInvoiceAttachMediaType({
        name: "lines.xlsx",
        type: "",
      })
    ).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  });
});