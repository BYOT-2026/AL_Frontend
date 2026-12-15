import { describe, expect, it } from "vitest";

import {
  grnLineFieldWidths,
  grnSupplierFieldWidths,
} from "@/features/grn/lib/grn-form-field-widths";

describe("grnSupplierFieldWidths", () => {
  it("sizes invoice no. independently of supplier name", () => {
    const widths = grnSupplierFieldWidths({
      supplierId: "s1",
      supplierInvoiceNo: "SIAO-P-22702594",
      invoiceDate: "2026-10-15",
      supplierOptions: [
        {
          value: "s1",
          label: "Very Long Supplier Name Private Limited",
        },
      ],
    });

    expect(widths.invoiceNo).toBe("17ch");
    expect(widths.supplier).not.toBe(widths.invoiceNo);
  });
});

describe("grnLineFieldWidths", () => {
  it("sizes qty column narrower than item names", () => {
    const widths = grnLineFieldWidths({
      lines: [
        {
          itemId: "i1",
          qty: "4.000",
          facilityId: "f1",
        },
      ],
      itemComboboxGroups: [
        {
          label: "Stock",
          items: [
            {
              id: "i1",
              itemCode: "ABC",
              itemName: "A very long product description for testing",
            },
          ],
        },
      ],
      facilityOptions: [{ value: "f1", label: "Main warehouse" }],
    });

    expect(widths.inwardQty).not.toBe(widths.item);
    expect(parseInt(widths.inwardQty, 10)).toBeLessThan(
      parseInt(widths.item, 10)
    );
  });
});