import type { QuotationExportTableRow } from "@/features/quotation/model/quotation-export-document";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";

export const QUOTATION_EXPORT_GRAND_TOTAL_LABEL = "Grand total";

function parseQuotationExportDisplayMoney(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "—") return null;
  const normalized = trimmed.replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export function sumQuotationExportMoneyColumn(
  rows: readonly QuotationExportTableRow[],
  columnIndex: number
): string {
  if (columnIndex < 0) return "—";

  let sum = 0;
  let any = false;
  for (const row of rows) {
    const parsed = parseQuotationExportDisplayMoney(row.cells[columnIndex] ?? "");
    if (parsed == null) continue;
    sum += parsed;
    any = true;
  }

  if (!any) return "—";
  return formatCatalogMoneyForDisplay(sum.toFixed(2));
}

export function buildQuotationExportGrandTotalCells(
  columnHeaders: readonly string[],
  dataRows: readonly QuotationExportTableRow[],
  options: {
    labelColumnHeader: string;
    sumColumnHeaders: readonly string[];
  }
): string[] {
  const cells = columnHeaders.map(() => "");
  const labelIndex = columnHeaders.indexOf(options.labelColumnHeader);
  if (labelIndex >= 0) {
    cells[labelIndex] = QUOTATION_EXPORT_GRAND_TOTAL_LABEL;
  }

  for (const header of options.sumColumnHeaders) {
    const columnIndex = columnHeaders.indexOf(header);
    if (columnIndex >= 0) {
      cells[columnIndex] = sumQuotationExportMoneyColumn(dataRows, columnIndex);
    }
  }

  return cells;
}