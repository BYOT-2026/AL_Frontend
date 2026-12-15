import { describe, expect, it } from "vitest";

import { createEmptyGrnLine } from "@/features/grn/model/grn-form.schema";
import {
  grnLinesShowInvoiceCaptureColumns,
  viewGrnInvoiceLine,
} from "@/features/grn/model/grn-invoice-line-view";

describe("viewGrnInvoiceLine", () => {
  it("shows manual entry when item and qty have no invoice capture", () => {
    const view = viewGrnInvoiceLine({
      ...createEmptyGrnLine(),
      itemId: "33333333-3333-4333-8333-333333333333",
      facilityId: "22222222-2222-4222-8222-222222222222",
      qty: "4",
    });
    expect(view.lineMatchStatus).toBe("manual");
    expect(view.isUnmatched).toBe(false);
    expect(view.extractedName).toBe("");
  });

  it("treats missing item as unmatched when invoice capture exists", () => {
    const view = viewGrnInvoiceLine({
      ...createEmptyGrnLine(),
      invoiceLabel: "LED Panel",
      invoiceQty: "2",
    });
    expect(view.lineMatchStatus).toBe("unmatched");
    expect(view.isUnmatched).toBe(true);
  });

  it("shows matched when capture maps to an item", () => {
    const view = viewGrnInvoiceLine({
      ...createEmptyGrnLine(),
      invoiceLabel: "LED Panel",
      itemId: "33333333-3333-4333-8333-333333333333",
      qty: "2",
    });
    expect(view.lineMatchStatus).toBe("matched");
  });
});

describe("grnLinesShowInvoiceCaptureColumns", () => {
  it("shows invoice columns when any line has capture metadata", () => {
    expect(
      grnLinesShowInvoiceCaptureColumns([
        createEmptyGrnLine(),
        {
          ...createEmptyGrnLine(),
          invoiceLabel: "Wire",
          itemId: "11111111-1111-4111-8111-111111111111",
        },
      ])
    ).toBe(true);
  });
});