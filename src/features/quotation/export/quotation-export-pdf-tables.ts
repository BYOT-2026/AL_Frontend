import { QUOTATION_EXPORT_AREAWISE_TABLE_TITLE } from "@/features/quotation/model/quotation-export-document";
import { QUOTATION_EXPORT_IMAGE_COLUMN_HEADER } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportTable } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportPdfPageMetrics } from "@/features/quotation/export/quotation-export-pdf-document";
import {
  QUOTATION_EXPORT_PDF_COLORS,
  QUOTATION_EXPORT_PDF_TABLE_CELL_PADDING_PT,
  QUOTATION_EXPORT_PDF_TABLE_HEAD_MIN_CELL_HEIGHT_PT,
} from "@/features/quotation/export/quotation-export-pdf-theme";
import type { CellHookData } from "jspdf-autotable";
import type { UserOptions } from "jspdf-autotable";

const LEFT_ALIGNED_HEADERS = new Set([
  "Area",
  "Item",
  "Description",
  "Remarks",
]);

const HEADER_PRINT_LABELS: Record<string, string> = {
  Price: "Unit price",
  Amount: "Line total",
  Qty: "Qty.",
  "Split qty": "Split qty.",
};

function quotationExportPdfColumnHalign(header: string): "left" | "center" {
  return LEFT_ALIGNED_HEADERS.has(header) ? "left" : "center";
}

/** Minimum column width (pt) so headers and typical values stay readable. */
const QUOTATION_EXPORT_PDF_COLUMN_MIN_WIDTH_PT: Readonly<
  Record<string, number>
> = {
  Area: 52,
  Item: 52,
  Description: 72,
  Qty: 34,
  Price: 52,
  Amount: 52,
  "GST rate": 46,
  "GST value": 50,
  Remarks: 64,
  "Split qty": 48,
};

const QUOTATION_EXPORT_PDF_COLUMN_FLEX_CAP_PT: Readonly<
  Partial<Record<string, number>>
> = {
  Item: 78,
  Description: 132,
  Remarks: 96,
};

function quotationExportPdfFlexGrowPriority(header: string): number | null {
  if (header === "Description") return 0;
  if (header === "Remarks") return 1;
  if (header === "Item") return 2;
  return null;
}

/**
 * Fits all columns within {@link contentWidthPt}, giving spare width to
 * Description and Remarks before Item.
 */
export function resolveQuotationExportPdfColumnWidthsPt(input: {
  columnHeaders: readonly string[];
  contentWidthPt: number;
  imageColumnWidthPt: number;
}): number[] {
  const { columnHeaders, contentWidthPt, imageColumnWidthPt } = input;

  const widths = columnHeaders.map((header) => {
    if (header === QUOTATION_EXPORT_IMAGE_COLUMN_HEADER) {
      return imageColumnWidthPt;
    }
    return QUOTATION_EXPORT_PDF_COLUMN_MIN_WIDTH_PT[header] ?? 44;
  });

  const sumWidths = () => widths.reduce((total, width) => total + width, 0);

  const shrinkToFit = () => {
    let over = sumWidths() - contentWidthPt;
    if (over <= 0) return;

    const shrinkOrder = columnHeaders
      .map((header, index) => ({ header, index }))
      .filter(
        ({ header }) =>
          header !== QUOTATION_EXPORT_IMAGE_COLUMN_HEADER &&
          quotationExportPdfFlexGrowPriority(header) == null
      )
      .sort((a, b) => widths[b.index]! - widths[a.index]!);

    for (const { header, index } of shrinkOrder) {
      if (over <= 0) break;
      const floor =
        QUOTATION_EXPORT_PDF_COLUMN_MIN_WIDTH_PT[header] ?? 40;
      const reducible = widths[index]! - floor;
      if (reducible <= 0) continue;
      const delta = Math.min(reducible, over);
      widths[index]! -= delta;
      over -= delta;
    }

    if (over <= 0) return;

    const flexShrinkOrder = columnHeaders
      .map((header, index) => ({ header, index }))
      .filter(
        ({ header }) => quotationExportPdfFlexGrowPriority(header) != null
      )
      .sort(
        (a, b) =>
          (quotationExportPdfFlexGrowPriority(b.header) ?? 0) -
          (quotationExportPdfFlexGrowPriority(a.header) ?? 0)
      );

    for (const { header, index } of flexShrinkOrder) {
      if (over <= 0) break;
      const floor =
        QUOTATION_EXPORT_PDF_COLUMN_MIN_WIDTH_PT[header] ?? 40;
      const reducible = widths[index]! - floor;
      if (reducible <= 0) continue;
      const delta = Math.min(reducible, over);
      widths[index]! -= delta;
      over -= delta;
    }
  };

  const growFlexColumns = () => {
    let spare = contentWidthPt - sumWidths();
    if (spare <= 0) return;

    const growOrder = columnHeaders
      .map((header, index) => ({ header, index }))
      .filter(
        ({ header }) => quotationExportPdfFlexGrowPriority(header) != null
      )
      .sort(
        (a, b) =>
          (quotationExportPdfFlexGrowPriority(a.header) ?? 99) -
          (quotationExportPdfFlexGrowPriority(b.header) ?? 99)
      );

    for (const { header, index } of growOrder) {
      if (spare <= 0) break;
      const cap =
        QUOTATION_EXPORT_PDF_COLUMN_FLEX_CAP_PT[header] ?? widths[index]!;
      const room = cap - widths[index]!;
      if (room <= 0) continue;
      const delta = Math.min(room, spare);
      widths[index]! += delta;
      spare -= delta;
    }
  };

  /** After preferred caps, absorb remaining page width into text columns. */
  const growFlexColumnsToContentWidth = () => {
    const flexColumns = columnHeaders
      .map((header, index) => ({ header, index }))
      .filter(
        ({ header }) => quotationExportPdfFlexGrowPriority(header) != null
      )
      .sort(
        (a, b) =>
          (quotationExportPdfFlexGrowPriority(a.header) ?? 99) -
          (quotationExportPdfFlexGrowPriority(b.header) ?? 99)
      );

    if (flexColumns.length === 0) return;

    let spare = contentWidthPt - sumWidths();
    if (spare <= 0) return;

    let cursor = 0;
    const maxSteps = Math.ceil(spare) * flexColumns.length + 4;
    while (spare > 0 && cursor < maxSteps) {
      const target = flexColumns[cursor % flexColumns.length]!;
      widths[target.index]! += 1;
      spare -= 1;
      cursor += 1;
    }
  };

  shrinkToFit();
  growFlexColumns();
  growFlexColumnsToContentWidth();
  if (sumWidths() > contentWidthPt) {
    shrinkToFit();
  }

  return widths;
}

function createQuotationExportPdfSoftTableDidParseCell(
  columnHeaders: readonly string[]
): (data: CellHookData) => void {
  return (data: CellHookData) => {
    const header = columnHeaders[data.column.index] ?? "";
    data.cell.styles.halign = quotationExportPdfColumnHalign(header);

    const mutedRule = {
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    } as const;

    if (data.section === "head") {
      data.cell.styles.lineWidth = { ...mutedRule, bottom: 0.35 };
      data.cell.styles.lineColor = QUOTATION_EXPORT_PDF_COLORS.rule;
      return;
    }

    if (data.section === "body") {
      const isLastRow = data.row.index === data.table.body.length - 1;
      data.cell.styles.lineWidth = {
        ...mutedRule,
        bottom: isLastRow ? 0 : 0.3,
      };
      data.cell.styles.lineColor = QUOTATION_EXPORT_PDF_COLORS.rule;
      if (header === "Description" || header === "Remarks") {
        data.cell.styles.valign = "top";
      }
      return;
    }

    if (data.section === "foot") {
      data.cell.styles.fontStyle = "bold";
      data.cell.styles.lineWidth = { ...mutedRule, top: 0.45 };
      data.cell.styles.lineColor = QUOTATION_EXPORT_PDF_COLORS.rule;
    }
  };
}

export function quotationExportPdfTableSectionTitle(
  tableTitle: string
): string {
  if (tableTitle === "Combined") {
    return "Proposed items";
  }
  if (tableTitle === QUOTATION_EXPORT_AREAWISE_TABLE_TITLE) {
    return "Area-wise allocation";
  }
  return tableTitle;
}

export function quotationExportPdfPrintColumnHeaders(
  headers: readonly string[]
): string[] {
  return headers.map((header) => {
    if (header === QUOTATION_EXPORT_IMAGE_COLUMN_HEADER) {
      return "";
    }
    return HEADER_PRINT_LABELS[header] ?? header;
  });
}

export function buildQuotationExportPdfLineTableOptions(
  table: QuotationExportTable,
  metrics: QuotationExportPdfPageMetrics,
  startY: number,
  imageColumnIndex: number,
  imageColumnWidthPt: number
): UserOptions {
  const columnWidthsPt = resolveQuotationExportPdfColumnWidthsPt({
    columnHeaders: table.columnHeaders,
    contentWidthPt: metrics.contentWidth,
    imageColumnWidthPt,
  });
  const columnStyles: UserOptions["columnStyles"] = {};

  table.columnHeaders.forEach((header, index) => {
    const style: NonNullable<UserOptions["columnStyles"]>[number] = {
      halign: quotationExportPdfColumnHalign(header),
      cellWidth: columnWidthsPt[index],
    };

    if (header === QUOTATION_EXPORT_IMAGE_COLUMN_HEADER) {
      style.minCellHeight = imageColumnWidthPt;
    }

    columnStyles[index] = style;
  });

  return {
    startY,
    margin: { left: metrics.marginX, right: metrics.marginX },
    tableWidth: metrics.contentWidth,
    head: [quotationExportPdfPrintColumnHeaders(table.columnHeaders)],
    body: table.rows.map((row) => [...row.cells]),
    foot: table.grandTotalRow ? [Array.from(table.grandTotalRow)] : undefined,
    theme: "plain",
    showHead: "everyPage",
    rowPageBreak: "avoid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: { ...QUOTATION_EXPORT_PDF_TABLE_CELL_PADDING_PT },
      halign: "left",
      valign: "middle",
      lineColor: QUOTATION_EXPORT_PDF_COLORS.rule,
      lineWidth: 0,
      textColor: QUOTATION_EXPORT_PDF_COLORS.ink,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: QUOTATION_EXPORT_PDF_COLORS.brandGold,
      textColor: QUOTATION_EXPORT_PDF_COLORS.ink,
      fontStyle: "bold",
      lineWidth: 0,
      valign: "middle",
      cellPadding: { ...QUOTATION_EXPORT_PDF_TABLE_CELL_PADDING_PT },
      minCellHeight: QUOTATION_EXPORT_PDF_TABLE_HEAD_MIN_CELL_HEIGHT_PT,
    },
    footStyles: {
      cellPadding: { ...QUOTATION_EXPORT_PDF_TABLE_CELL_PADDING_PT },
    },
    alternateRowStyles: {
      fillColor: QUOTATION_EXPORT_PDF_COLORS.zebra,
    },
    columnStyles,
    didParseCell: createQuotationExportPdfSoftTableDidParseCell(
      table.columnHeaders
    ),
  };
}