import {
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLUMN_WIDTH,
} from "@/features/quotation/export/quotation-export-excel-image-layout";
import type { QuotationExportSheetTableRegion } from "@/features/quotation/export/quotation-export-sheet-model";
import type ExcelJS from "exceljs";

const AUTOFIT_MIN_WIDTH = 8;
const AUTOFIT_MAX_WIDTH = 52;

/** Keep export table headers on one line in Excel. */
const EXCEL_TABLE_HEADER_MIN_WIDTH_BY_LABEL: Readonly<Record<string, number>> =
  {
    Area: 11,
    Item: 12,
    Description: 14,
    Qty: 9,
    Price: 10,
    Amount: 10,
    "GST rate": 12,
    "GST value": 12,
    "Split qty": 12,
    Remarks: 14,
  };

const EXCEL_REMARKS_COLUMN_MIN_WIDTH = 22;

export function quotationExportExcelColumnWidthForText(text: string): number {
  const longestLine = text
    .split(/\r?\n/)
    .reduce((max, line) => Math.max(max, line.length), 0);

  const width = longestLine * 1.05 + 2;
  return Math.min(AUTOFIT_MAX_WIDTH, Math.max(AUTOFIT_MIN_WIDTH, width));
}

function isImageThumbnailColumn(
  region: QuotationExportSheetTableRegion,
  col: number
): boolean {
  if (region.imageColumnIndex === null) {
    return false;
  }
  return (
    col >= region.imageColumnIndex &&
    col < region.imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS
  );
}

/**
 * Widens columns from table header/data only (skips company + party rows above).
 * Does not shrink fixed image columns below their layout width.
 */
export function applyQuotationExportExcelAutofitTableColumns(
  worksheet: ExcelJS.Worksheet,
  tableRegions: readonly QuotationExportSheetTableRegion[]
): void {
  const maxWidthByCol = new Map<number, number>();

  for (const region of tableRegions) {
    for (let row = region.headerRow; row <= region.lastDataRow; row += 1) {
      for (let col = 0; col < region.columnCount; col += 1) {
        if (isImageThumbnailColumn(region, col)) {
          continue;
        }

        const value = worksheet.getCell(row + 1, col + 1).value;
        const text =
          value == null
            ? ""
            : typeof value === "string" || typeof value === "number"
              ? String(value)
              : "";

        let width = quotationExportExcelColumnWidthForText(text);
        if (row === region.headerRow) {
          const headerFloor = EXCEL_TABLE_HEADER_MIN_WIDTH_BY_LABEL[text.trim()];
          if (headerFloor != null) {
            width = Math.max(width, headerFloor);
          }
        }
        maxWidthByCol.set(col, Math.max(maxWidthByCol.get(col) ?? 0, width));
      }
    }
  }

  const remarksColIndexes = new Set<number>();
  for (const region of tableRegions) {
    const headerRowValues = worksheet.getRow(region.headerRow + 1).values;
    if (!Array.isArray(headerRowValues)) continue;
    for (let col = 0; col < region.columnCount; col += 1) {
      const value = headerRowValues[col + 1];
      if (value === "Remarks") {
        remarksColIndexes.add(col);
      }
    }
  }

  for (const [col, width] of maxWidthByCol) {
    const column = worksheet.getColumn(col + 1);
    const imageLayoutWidth = QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLUMN_WIDTH;
    const isImageCol = tableRegions.some((region) =>
      isImageThumbnailColumn(region, col)
    );
    if (isImageCol) {
      column.width = Math.max(column.width ?? 0, imageLayoutWidth);
      continue;
    }

    const remarksFloor = remarksColIndexes.has(col)
      ? EXCEL_REMARKS_COLUMN_MIN_WIDTH
      : 0;
    column.width = Math.max(column.width ?? 0, width, remarksFloor);
  }
}