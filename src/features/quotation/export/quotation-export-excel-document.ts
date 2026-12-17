import {
  QUOTATION_EXPORT_BRAND_GOLD_LIGHT_ARGB,
  QUOTATION_EXPORT_BRAND_HEADER_TEXT_ARGB,
} from "@/features/quotation/export/quotation-export-brand-colors";
import { QUOTATION_EXPORT_EXCEL_BRAND_LOGO_COLUMN_WIDTH } from "@/features/quotation/export/quotation-export-excel-brand-logo";
import type {
  QuotationExportSheetAddressBlock,
  QuotationExportSheetDocumentLayout,
} from "@/features/quotation/export/quotation-export-excel-document-layout";
import {
  QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_LABEL_COL,
  QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_VALUE_START_COL,
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX,
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN,
} from "@/features/quotation/export/quotation-export-excel-document-layout";
import type ExcelJS from "exceljs";

const BORDER_THIN = { style: "thin" as const };

const LABEL_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: QUOTATION_EXPORT_BRAND_GOLD_LIGHT_ARGB },
};

const LABEL_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: QUOTATION_EXPORT_BRAND_HEADER_TEXT_ARGB },
};

const COMPANY_DETAIL_ROW_HEIGHT_PT = 18;

type DocumentFieldColumns = {
  labelCol: number;
  valueStartCol: number;
  valueEndCol: number;
};

function partyFieldColumns(documentColumnCount: number): DocumentFieldColumns {
  return {
    labelCol: 0,
    valueStartCol: 1,
    valueEndCol: documentColumnCount - 1,
  };
}

function companyDetailsColumns(documentColumnCount: number): DocumentFieldColumns {
  return {
    labelCol: QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_LABEL_COL,
    valueStartCol: QUOTATION_EXPORT_EXCEL_COMPANY_DETAILS_VALUE_START_COL,
    valueEndCol: documentColumnCount - 1,
  };
}

function mergeRowAcrossDocument(
  worksheet: ExcelJS.Worksheet,
  row: number,
  startCol: number,
  endCol: number
): ExcelJS.Cell {
  const excelRow = row + 1;
  if (endCol > startCol) {
    worksheet.mergeCells(excelRow, startCol + 1, excelRow, endCol + 1);
  }
  return worksheet.getCell(excelRow, startCol + 1);
}

function applyLabeledDocumentRow(
  worksheet: ExcelJS.Worksheet,
  row: number,
  columns: DocumentFieldColumns
): void {
  const labelCell = worksheet.getCell(row + 1, columns.labelCol + 1);

  labelCell.fill = LABEL_FILL;
  labelCell.font = LABEL_FONT;
  labelCell.alignment = { vertical: "middle", horizontal: "left" };
  labelCell.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };

  const valueCell = mergeRowAcrossDocument(
    worksheet,
    row,
    columns.valueStartCol,
    columns.valueEndCol
  );
  valueCell.alignment = {
    vertical: "middle",
    horizontal: "left",
    wrapText: true,
  };
  valueCell.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };
}

function readAddressLinesFromSheet(
  worksheet: ExcelJS.Worksheet,
  block: QuotationExportSheetAddressBlock,
  valueCol: number
): string[] {
  const lines: string[] = [];
  for (let row = block.startRow; row <= block.endRow; row += 1) {
    const value = worksheet.getCell(row + 1, valueCol + 1).value;
    if (value != null && String(value).trim() !== "") {
      lines.push(String(value).trim());
    }
  }
  return lines;
}

function applyAddressDocumentBlock(
  worksheet: ExcelJS.Worksheet,
  block: QuotationExportSheetAddressBlock,
  columns: DocumentFieldColumns,
  documentColumnCount: number
): void {
  const valueEndCol = documentColumnCount;
  const lines = readAddressLinesFromSheet(worksheet, block, columns.valueStartCol);
  const rowCount = block.endRow - block.startRow + 1;

  const labelCell = worksheet.getCell(block.startRow + 1, columns.labelCol + 1);
  labelCell.value = "Address";
  labelCell.fill = LABEL_FILL;
  labelCell.font = LABEL_FONT;
  labelCell.alignment = { vertical: "top", horizontal: "left" };
  labelCell.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };

  if (block.endRow > block.startRow) {
    worksheet.mergeCells(
      block.startRow + 1,
      columns.labelCol + 1,
      block.endRow + 1,
      columns.labelCol + 1
    );
  }

  worksheet.mergeCells(
    block.startRow + 1,
    columns.valueStartCol + 1,
    block.endRow + 1,
    valueEndCol
  );

  const valueCell = worksheet.getCell(block.startRow + 1, columns.valueStartCol + 1);
  valueCell.value = lines.join("\n");
  valueCell.alignment = { vertical: "top", horizontal: "left", wrapText: true };
  valueCell.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };

  const rowHeight = Math.max(16, Math.min(22, Math.ceil(72 / rowCount)));
  for (let row = block.startRow; row <= block.endRow; row += 1) {
    worksheet.getRow(row + 1).height = rowHeight;
  }
}

function applyCompanyLetterheadChrome(
  worksheet: ExcelJS.Worksheet,
  layout: QuotationExportSheetDocumentLayout
): void {
  const { startRow, endRow } = layout.companyLetterheadBlock;
  if (endRow < startRow) {
    return;
  }

  const logoExcelColStart = QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX + 1;
  const logoExcelColEnd =
    QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX +
    QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN;

  for (let col = logoExcelColStart; col <= logoExcelColEnd; col += 1) {
    worksheet.getColumn(col).width = Math.max(
      worksheet.getColumn(col).width ?? 0,
      QUOTATION_EXPORT_EXCEL_BRAND_LOGO_COLUMN_WIDTH
    );
  }

  worksheet.mergeCells(
    startRow + 1,
    logoExcelColStart,
    endRow + 1,
    logoExcelColEnd
  );

  const logoCell = worksheet.getCell(startRow + 1, logoExcelColStart);
  logoCell.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };
  logoCell.alignment = { vertical: "middle", horizontal: "center" };
}

export function applyQuotationExportExcelDocumentPresentation(
  worksheet: ExcelJS.Worksheet,
  layout: QuotationExportSheetDocumentLayout
): void {
  worksheet.views = [{ showGridLines: false }];
  worksheet.pageSetup = {
    paperSize: 9,
    orientation: "portrait",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: {
      left: 0.5,
      right: 0.5,
      top: 0.6,
      bottom: 0.6,
      header: 0.3,
      footer: 0.3,
    },
  };

  const docCols = layout.documentColumnCount;
  const valueSpanEnd = docCols - 1;
  const companyColumns = companyDetailsColumns(docCols);
  const partyColumns = partyFieldColumns(docCols);

  applyCompanyLetterheadChrome(worksheet, layout);

  for (const row of layout.companyLabeledFieldRows) {
    applyLabeledDocumentRow(worksheet, row, companyColumns);
    worksheet.getRow(row + 1).height = COMPANY_DETAIL_ROW_HEIGHT_PT;
  }

  if (layout.companyAddressBlock) {
    applyAddressDocumentBlock(
      worksheet,
      layout.companyAddressBlock,
      companyColumns,
      docCols
    );
  }

  const partyTitle = worksheet.getCell(layout.partyTitleRow + 1, 1);
  partyTitle.font = { bold: true, size: 11 };
  partyTitle.alignment = { vertical: "middle", horizontal: "left" };

  for (const row of layout.partyFieldRows) {
    applyLabeledDocumentRow(worksheet, row, partyColumns);
    worksheet.getRow(row + 1).height = COMPANY_DETAIL_ROW_HEIGHT_PT;
  }

  const termsTitle = worksheet.getCell(layout.termsTitleRow + 1, 1);
  termsTitle.font = { bold: true, size: 11 };
  termsTitle.alignment = { vertical: "middle", horizontal: "left" };

  for (const row of layout.termsContentRows) {
    const cell = mergeRowAcrossDocument(worksheet, row, 0, valueSpanEnd);
    cell.alignment = { vertical: "top", horizontal: "left", wrapText: true };
    cell.font = { size: 10 };
    const text = String(cell.value ?? "");
    if (text.length > 0) {
      const charsPerLine = Math.max(docCols * 9, 40);
      const lines = Math.max(1, Math.ceil(text.length / charsPerLine));
      worksheet.getRow(row + 1).height = Math.min(120, lines * 15);
    }
  }
}