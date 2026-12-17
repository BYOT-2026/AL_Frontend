import type { QuotationExportDocument } from "@/features/quotation/model/quotation-export-document";
import { QUOTATION_EXPORT_IMAGE_COLUMN_HEADER } from "@/features/quotation/model/quotation-export-document";
import {
  type QuotationExportSheetAddressBlock,
  type QuotationExportSheetDocumentLayout,
  resolveQuotationExportExcelDocumentColumnCount,
  splitQuotationExportAddressLines,
} from "@/features/quotation/export/quotation-export-excel-document-layout";
import {
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS,
} from "@/features/quotation/export/quotation-export-excel-image-layout";

export type QuotationExportSheetImageAnchor = {
  /** 0-based worksheet row index (top row of the 5-row image block) */
  row: number;
  /** 0-based column index */
  col: number;
  imageUrl: string;
};

export type QuotationExportSheetCellMerge = {
  topRow: number;
  bottomRow: number;
  leftCol: number;
  rightCol: number;
};

export type QuotationExportSheetTableRegion = {
  /** 0-based row index of the table title (e.g. Combined, Areawise) */
  titleRow: number;
  /** 0-based row index of the column header row */
  headerRow: number;
  /** 0-based first data row (inclusive) */
  firstDataRow: number;
  /** 0-based last data row (inclusive), including image filler rows */
  lastDataRow: number;
  /** When set, bold styling row for table grand totals */
  grandTotalRow: number | null;
  columnCount: number;
  columnHeaders: readonly string[];
  /** When set, two columns at this index keep fixed width for thumbnails */
  imageColumnIndex: number | null;
};

export type QuotationExportSheetModel = {
  rows: unknown[][];
  imageAnchors: QuotationExportSheetImageAnchor[];
  cellMerges: QuotationExportSheetCellMerge[];
  tableRegions: QuotationExportSheetTableRegion[];
  documentLayout: QuotationExportSheetDocumentLayout;
};

function tableRowCellsForSheet(cells: readonly string[]): string[] {
  return [...cells];
}

function emptySheetRow(columnCount: number): string[] {
  return Array.from({ length: columnCount }, () => "");
}

function mergeBlockForImageRow(
  topRow: number,
  imageColumnIndex: number,
  columnCount: number
): QuotationExportSheetCellMerge[] {
  const bottomRow = topRow + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS - 1;
  const merges: QuotationExportSheetCellMerge[] = [];

  for (let col = 0; col < imageColumnIndex; col += 1) {
    merges.push({
      topRow,
      bottomRow,
      leftCol: col,
      rightCol: col,
    });
  }

  merges.push({
    topRow,
    bottomRow,
    leftCol: imageColumnIndex,
    rightCol: imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS - 1,
  });

  const paddedColumns = Math.max(
    columnCount,
    imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS
  );

  for (
    let col = imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS;
    col < paddedColumns;
    col += 1
  ) {
    merges.push({
      topRow,
      bottomRow,
      leftCol: col,
      rightCol: col,
    });
  }

  return merges;
}

function paddedColumnsForImageTable(
  lineCells: readonly string[],
  imageColumnIndex: number
): number {
  return Math.max(
    lineCells.length,
    imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS
  );
}

function pushAddressFieldRows(
  rows: unknown[][],
  label: string,
  address: string
): QuotationExportSheetAddressBlock {
  const lines = splitQuotationExportAddressLines(address);
  const startRow = rows.length;
  rows.push([label, lines[0]]);
  for (let index = 1; index < lines.length; index += 1) {
    rows.push(["", lines[index]]);
  }
  return { startRow, endRow: rows.length - 1 };
}

function pushCompanyAddressFieldRows(
  rows: unknown[][],
  address: string
): QuotationExportSheetAddressBlock {
  const lines = splitQuotationExportAddressLines(address);
  const startRow = rows.length;
  rows.push(["", "", "Address", lines[0]]);
  for (let index = 1; index < lines.length; index += 1) {
    rows.push(["", "", "", lines[index]]);
  }
  return { startRow, endRow: rows.length - 1 };
}

function pushCombinedTableLineRows(
  rows: unknown[][],
  lineCells: string[],
  paddedColumns: number
): void {
  const paddedCells = [...lineCells];
  while (paddedCells.length < paddedColumns) {
    paddedCells.push("");
  }
  rows.push(paddedCells);

  for (
    let filler = 1;
    filler < QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS;
    filler += 1
  ) {
    rows.push(emptySheetRow(paddedColumns));
  }
}

export function buildQuotationExportSheetModel(
  document: QuotationExportDocument
): QuotationExportSheetModel {
  const rows: unknown[][] = [];
  const imageAnchors: QuotationExportSheetImageAnchor[] = [];
  const cellMerges: QuotationExportSheetCellMerge[] = [];
  const tableRegions: QuotationExportSheetTableRegion[] = [];

  const companyLetterheadStartRow = rows.length;
  const companyLabeledFieldRows: number[] = [];
  companyLabeledFieldRows.push(rows.length);
  rows.push(["", "", "Mobile Number", document.companyMobile]);
  if (document.companyEmail) {
    companyLabeledFieldRows.push(rows.length);
    rows.push(["", "", "Email", document.companyEmail]);
  }
  let companyAddressBlock: QuotationExportSheetAddressBlock | null = null;
  if (document.companyAddress) {
    companyAddressBlock = pushCompanyAddressFieldRows(rows, document.companyAddress);
  }
  const companyLetterheadEndRow =
    companyLabeledFieldRows.length > 0 || companyAddressBlock
      ? Math.max(
          ...companyLabeledFieldRows,
          companyAddressBlock?.endRow ?? companyLetterheadStartRow
        )
      : companyLetterheadStartRow;
  rows.push([]);
  rows.push([]);

  const partyTitleRow = rows.length;
  rows.push(["Party details"]);

  const partyFieldRows: number[] = [];
  partyFieldRows.push(rows.length);
  rows.push(["Name", document.party.name]);
  partyFieldRows.push(rows.length);
  rows.push(["Mobile Number", document.party.mobile]);
  if (document.party.gstin) {
    partyFieldRows.push(rows.length);
    rows.push(["GSTIN", document.party.gstin]);
  }
  rows.push([]);

  for (const table of document.tables) {
    const titleRowIndex = rows.length;
    rows.push([table.title]);
    const headerRowIndex = rows.length;
    rows.push([...table.columnHeaders]);
    const firstDataRowIndex = rows.length;
    let tableColumnCount = table.columnHeaders.length;
    let lastDataRowIndex = firstDataRowIndex - 1;

    const imageColumnIndex = table.columnHeaders.findIndex(
      (header) => header === QUOTATION_EXPORT_IMAGE_COLUMN_HEADER
    );
    const usesImageRowLayout = imageColumnIndex >= 0;

    for (const line of table.rows) {
      const sheetRowIndex = rows.length;
      const lineCells = tableRowCellsForSheet(line.cells);

      if (usesImageRowLayout) {
        const paddedColumns = paddedColumnsForImageTable(
          lineCells,
          imageColumnIndex
        );
        tableColumnCount = Math.max(tableColumnCount, paddedColumns);
        pushCombinedTableLineRows(rows, lineCells, paddedColumns);

        if (line.imageUrl) {
          imageAnchors.push({
            row: sheetRowIndex,
            col: imageColumnIndex,
            imageUrl: line.imageUrl,
          });
        }

        cellMerges.push(
          ...mergeBlockForImageRow(
            sheetRowIndex,
            imageColumnIndex,
            paddedColumns
          )
        );
      } else {
        tableColumnCount = Math.max(tableColumnCount, lineCells.length);
        rows.push(lineCells);
      }
      lastDataRowIndex = rows.length - 1;
    }

    let grandTotalRowIndex: number | null = null;
    if (table.grandTotalRow && table.grandTotalRow.length > 0) {
      const grandCells = [...table.grandTotalRow];
      while (grandCells.length < tableColumnCount) {
        grandCells.push("");
      }
      rows.push(grandCells);
      grandTotalRowIndex = rows.length - 1;
      lastDataRowIndex = grandTotalRowIndex;
    }

    const headerRow = rows[headerRowIndex] as string[];
    while (headerRow.length < tableColumnCount) {
      headerRow.push("");
    }

    if (usesImageRowLayout && lastDataRowIndex >= firstDataRowIndex) {
      cellMerges.push({
        topRow: headerRowIndex,
        bottomRow: headerRowIndex,
        leftCol: imageColumnIndex,
        rightCol: imageColumnIndex + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS - 1,
      });
    }

    if (lastDataRowIndex >= firstDataRowIndex) {
      tableRegions.push({
        titleRow: titleRowIndex,
        headerRow: headerRowIndex,
        firstDataRow: firstDataRowIndex,
        lastDataRow: lastDataRowIndex,
        grandTotalRow: grandTotalRowIndex,
        columnCount: tableColumnCount,
        columnHeaders: headerRow,
        imageColumnIndex: usesImageRowLayout ? imageColumnIndex : null,
      });
    }

    rows.push([]);
  }

  const termsTitleRow = rows.length;
  rows.push(["Terms and Conditions"]);
  const termsLines = document.termsAndConditions.split(/\r?\n/);
  const termsContentRows: number[] = [];
  if (termsLines.length === 0 || (termsLines.length === 1 && !termsLines[0])) {
    termsContentRows.push(rows.length);
    rows.push([""]);
  } else {
    for (const line of termsLines) {
      termsContentRows.push(rows.length);
      rows.push([line]);
    }
  }

  const documentColumnCount = resolveQuotationExportExcelDocumentColumnCount(
    tableRegions.map((region) => region.columnCount)
  );

  const documentLayout: QuotationExportSheetDocumentLayout = {
    documentColumnCount,
    companyLetterheadBlock: {
      startRow: companyLetterheadStartRow,
      endRow: companyLetterheadEndRow,
    },
    companyLabeledFieldRows,
    companyAddressBlock,
    partyTitleRow,
    partyFieldRows,
    termsTitleRow,
    termsContentRows,
  };

  return { rows, imageAnchors, cellMerges, tableRegions, documentLayout };
}