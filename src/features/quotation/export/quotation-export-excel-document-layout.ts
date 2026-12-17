/** Minimum document width in columns so letterhead does not look cramped before tables. */
export const QUOTATION_EXPORT_EXCEL_DOCUMENT_MIN_COLUMNS = 8;

export type QuotationExportSheetAddressBlock = {
  startRow: number;
  endRow: number;
};

export type QuotationExportSheetLetterheadBlock = {
  startRow: number;
  endRow: number;
};

/** 0-based column index for the logo (merged down the company contact rows). */
export const QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX = 0;

/** Number of worksheet columns reserved for the logo (horizontal stretch). */
export const QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN = 2;

/** 0-based column for Mobile / Email labels in the company details table. */
export const QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_LABEL_COL =
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX +
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN;

/** 0-based first column for company detail values (through document width). */
export const QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_VALUE_START_COL =
  QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_LABEL_COL + 1;

export type QuotationExportSheetDocumentLayout = {
  documentColumnCount: number;
  companyLetterheadBlock: QuotationExportSheetLetterheadBlock;
  companyLabeledFieldRows: number[];
  companyAddressBlock: QuotationExportSheetAddressBlock | null;
  partyTitleRow: number;
  partyFieldRows: number[];
  termsTitleRow: number;
  termsContentRows: number[];
};

/** Split long single-line addresses into readable export lines. */
export function splitQuotationExportAddressLines(address: string): string[] {
  const trimmed = address.trim();
  if (!trimmed || trimmed === "—") {
    return ["—"];
  }

  const newlineParts = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (newlineParts.length > 1) {
    return newlineParts;
  }

  if (trimmed.length <= 52) {
    return [trimmed];
  }

  return trimmed
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function resolveQuotationExportExcelDocumentColumnCount(
  tableColumnCounts: readonly number[]
): number {
  const maxTable = tableColumnCounts.reduce((max, count) => Math.max(max, count), 0);
  return Math.max(QUOTATION_EXPORT_EXCEL_DOCUMENT_MIN_COLUMNS, maxTable);
}