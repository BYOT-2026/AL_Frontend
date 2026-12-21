import { QUOTATION_EXPORT_IMAGE_COLUMN_HEADER } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportSheetTableRegion } from "@/features/quotation/export/quotation-export-sheet-model";
import type ExcelJS from "exceljs";

const LEFT_ALIGNED_HEADERS = new Set([
  "Area",
  "Item",
  "Description",
  "Remarks",
]);

const NUMERIC_VALUE_HEADERS = new Set([
  "Qty",
  "Price",
  "Amount",
  "GST value",
  "Split qty",
]);

export const QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN = {
  style: "thin" as const,
};

export const QUOTATION_EXPORT_EXCEL_TABLE_FULL_BORDER: Partial<ExcelJS.Borders> = {
  top: QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN,
  left: QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN,
  bottom: QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN,
  right: QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN,
};

export function quotationExportExcelTableHeaderHorizontalAlign(
  header: string
): "left" | "center" {
  return LEFT_ALIGNED_HEADERS.has(header) ? "left" : "center";
}

export function quotationExportExcelTableBodyHorizontalAlign(
  header: string,
  cellText: string
): "left" | "center" {
  if (cellText.trim() === "Grand total") {
    return "left";
  }
  return quotationExportExcelTableHeaderHorizontalAlign(header);
}

function parseExportNumericCellValue(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === "" || trimmed === "—") return null;
  const normalized = trimmed.replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function coerceWorksheetCellValue(
  value: ExcelJS.CellValue,
  header: string
): ExcelJS.CellValue {
  if (!NUMERIC_VALUE_HEADERS.has(header)) {
    return value;
  }
  if (value == null || value === "") {
    return value;
  }
  if (typeof value === "number") {
    return value;
  }
  const parsed = parseExportNumericCellValue(String(value));
  return parsed ?? value;
}

/** Master cell for a coordinate (merged slaves share the master). */
export function quotationExportExcelResolveWorksheetCell(
  worksheet: ExcelJS.Worksheet,
  rowIndex: number,
  colIndex: number
): ExcelJS.Cell {
  const cell = worksheet.getCell(rowIndex + 1, colIndex + 1);
  if (cell.isMerged && cell.master) {
    return cell.master;
  }
  return cell;
}

export function applyQuotationExportExcelTableRegionPresentation(
  worksheet: ExcelJS.Worksheet,
  region: QuotationExportSheetTableRegion
): void {
  const headers = region.columnHeaders;

  for (let row = region.headerRow; row <= region.lastDataRow; row += 1) {
    const isHeader = row === region.headerRow;
    const isGrandTotal =
      region.grandTotalRow != null && row === region.grandTotalRow;

    for (let col = 0; col < region.columnCount; col += 1) {
      const rawCell = worksheet.getCell(row + 1, col + 1);
      if (rawCell.isMerged && rawCell.master && rawCell !== rawCell.master) {
        continue;
      }

      const cell = quotationExportExcelResolveWorksheetCell(
        worksheet,
        row,
        col
      );
      const header = headers[col] ?? "";

      cell.border = { ...QUOTATION_EXPORT_EXCEL_TABLE_FULL_BORDER };

      if (isHeader) {
        continue;
      }

      if (!isGrandTotal && header !== QUOTATION_EXPORT_IMAGE_COLUMN_HEADER) {
        const coerced = coerceWorksheetCellValue(cell.value, header);
        if (coerced !== cell.value) {
          cell.value = coerced;
        }
        if (typeof cell.value === "number") {
          cell.numFmt = "#,##0.##";
        }
      }

      const cellText =
        cell.value == null || cell.value === ""
          ? ""
          : String(cell.value);
      const horizontal = quotationExportExcelTableBodyHorizontalAlign(
        header,
        cellText
      );

      cell.alignment = {
        vertical: "middle",
        horizontal,
        wrapText:
          header === "Description" ||
          header === "Remarks" ||
          header === "Item",
      };
    }
  }
}