import { describe, expect, it } from "vitest";

import {
  buildQuotationExportDocument,
  QUOTATION_EXPORT_COMPANY_TITLE,
  QUOTATION_EXPORT_AREAWISE_TABLE_TITLE,
} from "@/features/quotation/model/quotation-export-document";
import { QUOTATION_EXPORT_GRAND_TOTAL_LABEL } from "@/features/quotation/model/quotation-export-grand-totals";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

describe("buildQuotationExportDocument", () => {
  const party = {
    name: "Acme Corp",
    mobile: "9876543210",
    address: "12 Market Road",
    gstin: "29ABCDE1234F1Z5",
  };

  const tableOptions = {
    resolveItemLabel: () => "Panel A",
    resolveUom: () => "PCS",
    resolveAmount: () => "1000.00",
    formatPrice: () => "500.00",
  };

  const fullCombinedExportContent = {
    includeDescription: true,
    includeImage: true,
    includeRemarks: true,
  };

  it("places description after item and image url last", () => {
    const row = createEmptyQuotationUiRow();
    row.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    row.qty = "1";
    row.unitPrice = "10";
    const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "",
      enableSplit: false,
      enableGstBreakdown: false,
      ...fullCombinedExportContent,
      rows: [row],
      tableOptions: {
        ...tableOptions,
        resolveItemDescription: () => "Warm white panel",
        resolveItemImageUrl: () => "https://cdn.example.com/a.png",
      },
    });
    expect(doc.tables[0]?.rows[0]).toEqual({
      cells: ["Panel A", "Warm white panel", "1", "500.00", "1000.00", "", ""],
      imageUrl: "https://cdn.example.com/a.png",
    });
  });

  it("uses combined table when split is off", () => {
    const row = createEmptyQuotationUiRow();
    row.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    row.qty = "2";
    row.unitPrice = "500";
  const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "Net 30",
      enableSplit: false,
      enableGstBreakdown: false,
      rows: [row],
      tableOptions,
    });
    expect(doc.companyTitle).toBe(QUOTATION_EXPORT_COMPANY_TITLE);
    expect(doc.companyEmail).toBeNull();
    expect(doc.companyAddress).toBeNull();
    expect(doc.tables).toHaveLength(1);
    expect(doc.tables[0]?.title).toBe("Combined");
    expect(doc.termsAndConditions).toBe("Net 30");
  });

  it("includes combined and each split table when split is on", () => {
    const parent = createEmptyQuotationUiRow();
    parent.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    parent.qty = "10";
    parent.unitPrice = "100";

    const child = createEmptyQuotationUiRow();
    child.isSplitChild = true;
    child.catalogItemKey = parent.catalogItemKey;
    child.splitName = "Floor A";
    child.splitQty = "4";
    child.unitPrice = "100";

    const child2 = createEmptyQuotationUiRow();
    child2.isSplitChild = true;
    child2.catalogItemKey = parent.catalogItemKey;
    child2.splitName = "Floor B";
    child2.splitQty = "6";
    child2.unitPrice = "100";

    const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "",
      enableSplit: true,
      enableGstBreakdown: false,
      ...fullCombinedExportContent,
      rows: [parent, child, child2],
      tableOptions,
    });

    expect(doc.tables).toHaveLength(2);
    expect(doc.tables[0]?.title).toBe("Combined");
    expect(doc.tables[0]?.columnHeaders).toEqual([
      "Item",
      "Description",
      "Qty",
      "Price",
      "Amount",
      "Remarks",
      "Image",
    ]);
    expect(doc.tables[1]?.title).toBe(QUOTATION_EXPORT_AREAWISE_TABLE_TITLE);
    expect(doc.tables[1]?.columnHeaders).toEqual([
      "Area",
      "Item",
      "Split qty",
      "Price",
      "Amount",
    ]);
    expect(doc.tables[1]?.rows).toEqual([
      {
        cells: ["Floor A", "Panel A", "4", "500.00", "1000.00"],
        imageUrl: null,
      },
      {
        cells: ["Floor B", "Panel A", "6", "500.00", "1000.00"],
        imageUrl: null,
      },
    ]);
    expect(doc.tables[1]?.grandTotalRow).toEqual([
      QUOTATION_EXPORT_GRAND_TOTAL_LABEL,
      "",
      "",
      "",
      "2000",
    ]);
    expect(doc.tables[0]?.grandTotalRow?.[0]).toBe(QUOTATION_EXPORT_GRAND_TOTAL_LABEL);
    expect(doc.tables[0]?.grandTotalRow?.[4]).toBe("1000");
  });

  it("includes GST on combined only when GST breakdown is on, not on areawise", () => {
    const parent = createEmptyQuotationUiRow();
    parent.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    parent.qty = "10";
    parent.unitPrice = "100";

    const child = createEmptyQuotationUiRow();
    child.isSplitChild = true;
    child.catalogItemKey = parent.catalogItemKey;
    child.splitName = "Floor A";
    child.splitQty = "4";
    child.unitPrice = "100";

    const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "",
      enableSplit: true,
      enableGstBreakdown: true,
      ...fullCombinedExportContent,
      rows: [parent, child],
      tableOptions,
    });

    expect(doc.tables[0]?.columnHeaders).toContain("GST rate");
    expect(doc.tables[1]?.columnHeaders).toEqual([
      "Area",
      "Item",
      "Split qty",
      "Price",
      "Amount",
    ]);
  });

  it("omits optional combined columns when export content options are off", () => {
    const row = createEmptyQuotationUiRow();
    row.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    row.qty = "1";
    row.unitPrice = "10";

    const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "",
      enableSplit: false,
      enableGstBreakdown: false,
      includeDescription: false,
      includeImage: false,
      includeRemarks: false,
      rows: [row],
      tableOptions: {
        ...tableOptions,
        resolveItemDescription: () => "Warm white panel",
        resolveItemImageUrl: () => "https://cdn.example.com/a.png",
      },
    });

    expect(doc.tables[0]?.columnHeaders).toEqual([
      "Item",
      "Qty",
      "Price",
      "Amount",
    ]);
    expect(doc.tables[0]?.rows[0]?.cells).toEqual([
      "Panel A",
      "1",
      "500.00",
      "1000.00",
    ]);
    expect(doc.tables[0]?.rows[0]?.imageUrl).toBeNull();
  });

  it("adds grand totals for amount and GST value on combined when GST is on", () => {
    const row = createEmptyQuotationUiRow();
    row.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    row.qty = "2";
    row.unitPrice = "500";

    const doc = buildQuotationExportDocument({
      party,
      termsAndConditions: "",
      enableSplit: false,
      enableGstBreakdown: true,
      ...fullCombinedExportContent,
      rows: [row],
      tableOptions: {
        ...tableOptions,
        resolveGstBreakdown: () => ({
          gstRate: "18%",
          gstValue: "152.54",
        }),
      },
    });

    const headers = doc.tables[0]?.columnHeaders ?? [];
    const grand = doc.tables[0]?.grandTotalRow ?? [];
    expect(grand[headers.indexOf("Item")]).toBe(QUOTATION_EXPORT_GRAND_TOTAL_LABEL);
    expect(grand[headers.indexOf("Amount")]).toBe("1000");
    expect(grand[headers.indexOf("GST value")]).toBe("152.54");
  });
});