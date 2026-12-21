import { describe, expect, it } from "vitest";

import { grnFormDefaults } from "@/features/grn/model/grn-form.schema";
import {
  applyInvoiceExtraction,
  matchStockItem,
  matchSupplierId,
} from "@/features/grn/model/match-invoice-extraction";
import type { Item } from "@/features/item/model/item.types";

const item = (overrides: Partial<Item>): Item => ({
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  tempItemId: null,
  skuCode: "SKU-1",
  skuName: "COB Warm White 12W",
  description: null,
  imageUrl: null,
  category: null,
  brand: null,
  uom: null,
  hsn: null,
  gstRate: null,
  itemType: null,
  dlp: null,
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: null,
  isStockItem: true,
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

describe("matchSupplierId", () => {
  it("matches supplier labels case-insensitively", () => {
    expect(
      matchSupplierId("Acme Lighting", [
        { value: "s1", label: "ACME Lighting Pvt Ltd" },
      ])
    ).toBe("s1");
  });
});

describe("matchStockItem", () => {
  it("prefers part number over description", () => {
    const found = matchStockItem([item({ skuCode: "SIG-DRV-40W" })], {
      description: "Unrelated label",
      supplierCode: "SIG-DRV-40W",
    });
    expect(found?.skuCode).toBe("SIG-DRV-40W");
  });

  it("matches 12-digit part number to sku code", () => {
    const partNo = "890123456789";
    const found = matchStockItem([item({ skuCode: partNo })], {
      description: "Unrelated label",
      supplierCode: partNo,
    });
    expect(found?.skuCode).toBe(partNo);
  });

  it("does not match on a bare EAN barcode in part_number", () => {
    const found = matchStockItem([item({ skuCode: "8901234567890" })], {
      description: "COB Warm White 12W",
      supplierCode: "8901234567890",
    });
    expect(found?.skuName).toBe("COB Warm White 12W");
  });
});

describe("applyInvoiceExtraction disabled catalog", () => {
  it("does not auto-match disabled stock items", () => {
    const result = applyInvoiceExtraction({
      extraction: {
        supplierName: null,
        invoiceNumber: null,
        invoiceDate: null,
        lines: [
          {
            description: "COB Warm White 12W",
            supplierCode: "SKU-1",
            quantity: "1",
          },
        ],
      },
      supplierOptions: [],
      stockItems: [item({ status: "disabled" })],
      defaultFacilityId: "f1",
      previous: grnFormDefaults("f1"),
    });

    expect(result.unmatchedLineCount).toBe(1);
    expect(result.values.lines[0]?.itemId).toBe("");
  });
});

describe("applyInvoiceExtraction", () => {
  it("marks unknown catalogue lines as unmatched", () => {
    const result = applyInvoiceExtraction({
      extraction: {
        supplierName: "Acme",
        invoiceNumber: "INV-9",
        invoiceDate: "2026-03-01",
        lines: [
          {
            description: "COB Warm White 12W",
            supplierCode: null,
            quantity: "4",
          },
          {
            description: "Unknown driver",
            supplierCode: "SIG-DRV-40W",
            quantity: "2",
          },
        ],
      },
      supplierOptions: [{ value: "s1", label: "Acme" }],
      stockItems: [item({})],
      defaultFacilityId: "f1",
      previous: grnFormDefaults("f1"),
    });

    expect(result.matchedLineCount).toBe(1);
    expect(result.unmatchedLineCount).toBe(1);
    expect(result.values.lines[0]?.matchStatus).toBe("matched");
    expect(result.values.lines[1]?.matchStatus).toBe("unmatched");
    expect(result.values.lines[1]?.qty).toBe("");
    expect(result.values.lines[1]?.invoiceQty).toBe("2");
    expect(result.values.supplierInvoiceNo).toBe("INV-9");
    expect(result.values.supplierId).toBe("s1");
    expect(result.values.supplierMatchStatus).toBe("matched");
    expect(result.values.extractedSupplierName).toBe("Acme");
  });

  it("keeps manual lines when invoice capture is applied afterward", () => {
    const result = applyInvoiceExtraction({
      extraction: {
        supplierName: null,
        invoiceNumber: "INV-2",
        invoiceDate: null,
        lines: [
          {
            description: "Invoice line",
            supplierCode: null,
            quantity: "1",
          },
        ],
      },
      supplierOptions: [],
      stockItems: [item({ skuName: "Invoice line" })],
      defaultFacilityId: "f1",
      previous: {
        ...grnFormDefaults("f1"),
        supplierId: "s-manual",
        lines: [
          {
            itemId: "99999999-9999-4999-8999-999999999999",
            facilityId: "f1",
            qty: "3",
          },
          {
            itemId: "",
            facilityId: "f1",
            qty: "",
          },
        ],
      },
    });

    expect(result.values.lines).toHaveLength(2);
    expect(result.values.lines[0]?.itemId).toBe(
      "99999999-9999-4999-8999-999999999999"
    );
    expect(result.values.lines[0]?.qty).toBe("3");
    expect(result.values.lines[0]?.invoiceLabel).toBeUndefined();
    expect(result.values.lines[1]?.invoiceLabel).toBe("Invoice line");
  });
});