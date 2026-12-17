import { describe, expect, it } from "vitest";

import { QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS } from "@/features/quotation/export/quotation-export-excel-image-layout";
import { buildQuotationExportSheetModel } from "@/features/quotation/export/quotation-export-sheet-model";
import {
  buildQuotationExportDocument,
  QUOTATION_EXPORT_AREAWISE_TABLE_TITLE,
} from "@/features/quotation/model/quotation-export-document";
import { QUOTATION_EXPORT_GRAND_TOTAL_LABEL } from "@/features/quotation/model/quotation-export-grand-totals";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

describe("buildQuotationExportSheetModel", () => {
  it("records image column anchors without putting URLs in cells", () => {
    const row = createEmptyQuotationUiRow();
    row.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    row.qty = "1";
    row.unitPrice = "10";

    const doc = buildQuotationExportDocument({
      party: {
        name: "Acme",
        mobile: "9999999999",
        address: "",
        gstin: null,
      },
      termsAndConditions: "",
      enableSplit: false,
      enableGstBreakdown: false,
      includeDescription: true,
      includeImage: true,
      rows: [row],
      tableOptions: {
        resolveItemLabel: () => "Panel",
        resolveUom: () => "PCS",
        resolveAmount: () => "10.00",
        formatPrice: () => "10.00",
        resolveItemImageUrl: () => "/api/v1/media/panel.png",
      },
    });

    const { rows, imageAnchors, cellMerges, tableRegions } =
      buildQuotationExportSheetModel(doc);
    const combinedTitleIndex = rows.findIndex((r) => r[0] === "Combined");
    expect(combinedTitleIndex).toBeGreaterThanOrEqual(0);

    expect(imageAnchors).toHaveLength(1);
    expect(imageAnchors[0]?.imageUrl).toBe("/api/v1/media/panel.png");
    expect(imageAnchors[0]?.col).toBe(6);

    const anchorRow = imageAnchors[0]!.row;
    const dataRow = rows[anchorRow] as string[];
    expect(dataRow[dataRow.length - 1]).toBe("");
    expect(rows[anchorRow + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS - 1]).toBeDefined();
    expect(cellMerges.length).toBeGreaterThan(0);
    expect(cellMerges.some((m) => m.topRow === anchorRow && m.leftCol === 0)).toBe(
      true
    );
    expect(
      cellMerges.some(
        (m) =>
          m.topRow === anchorRow &&
          m.leftCol === 6 &&
          m.rightCol === 7 &&
          m.bottomRow === anchorRow + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS - 1
      )
    ).toBe(true);
    expect(tableRegions).toHaveLength(1);
    expect(tableRegions[0]?.headerRow).toBe(anchorRow - 1);
    expect(tableRegions[0]?.columnCount).toBeGreaterThanOrEqual(7);
  });

  it("reserves five sheet rows per combined line even without an image", () => {
    const withImage = createEmptyQuotationUiRow();
    withImage.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    withImage.qty = "1";
    withImage.unitPrice = "10";

    const withoutImage = createEmptyQuotationUiRow();
    withoutImage.catalogItemKey = "item:661e8400-e29b-41d4-a716-446655440001";
    withoutImage.qty = "2";
    withoutImage.unitPrice = "5";

    const doc = buildQuotationExportDocument({
      party: {
        name: "Acme",
        mobile: "9999999999",
        address: "",
        gstin: null,
      },
      termsAndConditions: "",
      enableSplit: false,
      enableGstBreakdown: false,
      includeImage: true,
      rows: [withImage, withoutImage],
      tableOptions: {
        resolveItemLabel: (key) => (key.includes("661") ? "Screws" : "Panel"),
        resolveUom: () => "PCS",
        resolveAmount: () => "10.00",
        formatPrice: () => "10.00",
        resolveItemImageUrl: (key) =>
          key.includes("661") ? null : "/api/v1/media/panel.png",
      },
    });

    const { rows, imageAnchors } = buildQuotationExportSheetModel(doc);
    const panelAnchorRow = imageAnchors[0]!.row;
    const screwsRowIndex = panelAnchorRow + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS;
    expect((rows[screwsRowIndex] as string[])[0]).toBe("Screws");
  });

  it("omits GST columns on the areawise Excel table when GST breakdown is on", () => {
    const parent = createEmptyQuotationUiRow();
    parent.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    parent.qty = "10";
    parent.unitPrice = "100";

    const child = createEmptyQuotationUiRow();
    child.isSplitChild = true;
    child.catalogItemKey = parent.catalogItemKey;
    child.splitName = "Dining";
    child.splitQty = "5";
    child.unitPrice = "100";

    const doc = buildQuotationExportDocument({
      party: {
        name: "Acme",
        mobile: "9999999999",
        address: "",
        gstin: null,
      },
      termsAndConditions: "",
      enableSplit: true,
      enableGstBreakdown: true,
      includeDescription: true,
      includeImage: true,
      rows: [parent, child],
      tableOptions: {
        resolveItemLabel: () => "Panel Light",
        resolveUom: () => "PCS",
        resolveAmount: () => "10000.00",
        formatPrice: () => "2000.00",
        resolveGstBreakdown: () => ({ gstRate: "18%", gstValue: "1500.00" }),
      },
    });

    const { rows, tableRegions } = buildQuotationExportSheetModel(doc);
    const areawiseTitleIndex = rows.findIndex(
      (row) => row[0] === QUOTATION_EXPORT_AREAWISE_TABLE_TITLE
    );
    expect(areawiseTitleIndex).toBeGreaterThanOrEqual(0);

    const areawiseHeader = rows[areawiseTitleIndex + 1] as string[];
    expect(areawiseHeader).toEqual([
      "Area",
      "Item",
      "Split qty",
      "Price",
      "Amount",
    ]);
    expect(areawiseHeader).not.toContain("GST rate");
    expect(areawiseHeader).not.toContain("GST value");

    const combinedRegion = tableRegions.find((r) =>
      (rows[r.titleRow] as string[])[0]?.includes("Combined")
    );
    const areawiseRegion = tableRegions.find(
      (r) => (rows[r.titleRow] as string[])[0] === QUOTATION_EXPORT_AREAWISE_TABLE_TITLE
    );
    expect(combinedRegion?.columnCount).toBeGreaterThan(
      areawiseRegion?.columnCount ?? 0
    );

    const combinedGrandRow = rows[combinedRegion?.grandTotalRow ?? -1] as
      | string[]
      | undefined;
    expect(combinedGrandRow?.[0]).toBe(QUOTATION_EXPORT_GRAND_TOTAL_LABEL);
    const amountCol = combinedRegion
      ? (rows[combinedRegion.headerRow] as string[]).indexOf("Amount")
      : -1;
    expect(combinedGrandRow?.[amountCol]).toBe("10000");

    const areawiseGrandRow = rows[areawiseRegion?.grandTotalRow ?? -1] as
      | string[]
      | undefined;
    expect(areawiseGrandRow?.[0]).toBe(QUOTATION_EXPORT_GRAND_TOTAL_LABEL);
    expect(areawiseGrandRow?.[4]).toBe("10000");
  });
});