import type { QuotationExportDocument } from "@/features/quotation/model/quotation-export-document";
import { loadQuotationExportImageAssetMap } from "@/features/quotation/export/quotation-export-pdf-images";
import {
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLUMN_WIDTH,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROW_HEIGHT_PT,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS,
} from "@/features/quotation/export/quotation-export-excel-image-layout";
import { applyQuotationExportExcelAutofitTableColumns } from "@/features/quotation/export/quotation-export-excel-column-width";
import {
  applyQuotationExportExcelTableRegionPresentation,
  quotationExportExcelTableHeaderHorizontalAlign,
  QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN,
  QUOTATION_EXPORT_EXCEL_TABLE_FULL_BORDER,
} from "@/features/quotation/export/quotation-export-excel-table-style";
import {
  QUOTATION_EXPORT_BRAND_GOLD_ARGB,
  QUOTATION_EXPORT_BRAND_HEADER_TEXT_ARGB,
} from "@/features/quotation/export/quotation-export-brand-colors";
import { loadQuotationExportBrandLogo } from "@/features/quotation/export/quotation-export-brand-logo";
import { applyQuotationExportExcelCompanyBrandLogo } from "@/features/quotation/export/quotation-export-excel-brand-logo";
import { applyQuotationExportExcelDocumentPresentation } from "@/features/quotation/export/quotation-export-excel-document";
import {
  buildQuotationExportSheetModel,
  type QuotationExportSheetCellMerge,
  type QuotationExportSheetImageAnchor,
  type QuotationExportSheetTableRegion,
} from "@/features/quotation/export/quotation-export-sheet-model";
import type ExcelJS from "exceljs";

export {
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS as EXCEL_IMAGE_SPAN_COLS,
  QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS as EXCEL_IMAGE_SPAN_ROWS,
} from "@/features/quotation/export/quotation-export-excel-image-layout";

export type QuotationExportExcelImageAnchorRange = {
  tl: { col: number; row: number };
  br: { col: number; row: number };
};

export function quotationExportExcelImageAnchorRange(
  anchor: Pick<QuotationExportSheetImageAnchor, "col" | "row">
): QuotationExportExcelImageAnchorRange {
  return {
    tl: { col: anchor.col, row: anchor.row },
    br: {
      col: anchor.col + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS,
      row: anchor.row + QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS,
    },
  };
}

const EXCEL_TABLE_HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: QUOTATION_EXPORT_BRAND_GOLD_ARGB },
};

const EXCEL_TABLE_HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: QUOTATION_EXPORT_BRAND_HEADER_TEXT_ARGB },
};

/** DrawingML EMU per pixel at 96 dpi — inset picture so cell borders remain visible. */
const EXCEL_IMAGE_BORDER_INSET_EMU = 19050;

function applyQuotationExportExcelCellMerge(
  worksheet: ExcelJS.Worksheet,
  merge: QuotationExportSheetCellMerge
): void {
  for (let row = merge.topRow; row <= merge.bottomRow; row += 1) {
    for (let col = merge.leftCol; col <= merge.rightCol; col += 1) {
      const cell = worksheet.getCell(row + 1, col + 1);
      cell.border = {
        top:
          row === merge.topRow
            ? QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN
            : cell.border?.top,
        bottom:
          row === merge.bottomRow
            ? QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN
            : cell.border?.bottom,
        left:
          col === merge.leftCol
            ? QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN
            : cell.border?.left,
        right:
          col === merge.rightCol
            ? QUOTATION_EXPORT_EXCEL_TABLE_BORDER_THIN
            : cell.border?.right,
      };
    }
  }

  const topLeft = worksheet.getCell(merge.topRow + 1, merge.leftCol + 1);
  topLeft.alignment = { vertical: "middle", wrapText: true };

  worksheet.mergeCells(
    merge.topRow + 1,
    merge.leftCol + 1,
    merge.bottomRow + 1,
    merge.rightCol + 1
  );

  topLeft.border = { ...QUOTATION_EXPORT_EXCEL_TABLE_FULL_BORDER };
}

function applyQuotationExportExcelTableTitle(
  worksheet: ExcelJS.Worksheet,
  region: QuotationExportSheetTableRegion
): void {
  if (region.columnCount > 1) {
    worksheet.mergeCells(
      region.titleRow + 1,
      1,
      region.titleRow + 1,
      region.columnCount
    );
  }

  const titleCell = worksheet.getCell(region.titleRow + 1, 1);
  titleCell.font = { bold: true, size: 11 };
  titleCell.alignment = { horizontal: "left", vertical: "middle" };
}

function applyQuotationExportExcelTableRegion(
  worksheet: ExcelJS.Worksheet,
  region: QuotationExportSheetTableRegion
): void {
  for (let col = 0; col < region.columnCount; col += 1) {
    const header = region.columnHeaders[col] ?? "";
    const headerCell = worksheet.getCell(region.headerRow + 1, col + 1);
    const headerTarget =
      headerCell.isMerged && headerCell.master
        ? headerCell.master
        : headerCell;
    headerTarget.fill = EXCEL_TABLE_HEADER_FILL;
    headerTarget.font = EXCEL_TABLE_HEADER_FONT;
    headerTarget.alignment = {
      vertical: "middle",
      horizontal: quotationExportExcelTableHeaderHorizontalAlign(header),
      wrapText: false,
    };
  }

  if (region.grandTotalRow != null) {
    for (let col = 0; col < region.columnCount; col += 1) {
      const cell = worksheet.getCell(region.grandTotalRow + 1, col + 1);
      cell.font = { ...(cell.font ?? {}), bold: true };
    }
  }
}

function applyQuotationExportExcelMergeBlockSizing(
  worksheet: ExcelJS.Worksheet,
  cellMerges: QuotationExportSheetCellMerge[]
): void {
  for (const merge of cellMerges) {
    const rowSpan = merge.bottomRow - merge.topRow + 1;
    if (rowSpan !== QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROWS) {
      continue;
    }

    for (let row = merge.topRow; row <= merge.bottomRow; row += 1) {
      worksheet.getRow(row + 1).height =
        QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_ROW_HEIGHT_PT;
    }

    const colSpan = merge.rightCol - merge.leftCol + 1;
    if (colSpan === QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLS) {
      for (let col = merge.leftCol; col <= merge.rightCol; col += 1) {
        worksheet.getColumn(col + 1).width =
          QUOTATION_EXPORT_EXCEL_IMAGE_SPAN_COLUMN_WIDTH;
      }
    }
  }
}

export async function quotationExportExcelBlob(
  document: QuotationExportDocument
): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const { rows, imageAnchors, cellMerges, tableRegions, documentLayout } =
    buildQuotationExportSheetModel(document);
  const imageUrls = imageAnchors.map((anchor) => anchor.imageUrl);
  const imageByUrl = await loadQuotationExportImageAssetMap(imageUrls);

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Quotation");

  for (const row of rows) {
    worksheet.addRow(row);
  }

  applyQuotationExportExcelDocumentPresentation(worksheet, documentLayout);

  const brandLogo = await loadQuotationExportBrandLogo();
  if (brandLogo) {
    applyQuotationExportExcelCompanyBrandLogo(
      worksheet,
      workbook,
      documentLayout,
      brandLogo
    );
  }

  for (const merge of cellMerges) {
    applyQuotationExportExcelCellMerge(worksheet, merge);
  }

  for (const region of tableRegions) {
    applyQuotationExportExcelTableTitle(worksheet, region);
    applyQuotationExportExcelTableRegion(worksheet, region);
  }

  applyQuotationExportExcelMergeBlockSizing(worksheet, cellMerges);
  applyQuotationExportExcelAutofitTableColumns(worksheet, tableRegions);

  for (const region of tableRegions) {
    applyQuotationExportExcelTableRegionPresentation(worksheet, region);
  }

  for (const anchor of imageAnchors) {
    const asset = imageByUrl.get(anchor.imageUrl);
    if (!asset) continue;

    const imageId = workbook.addImage({
      buffer: asset.buffer,
      extension: asset.extension,
    });

    const range = quotationExportExcelImageAnchorRange(anchor);
    const inset = EXCEL_IMAGE_BORDER_INSET_EMU;
    worksheet.addImage(imageId, {
      tl: {
        nativeCol: range.tl.col,
        nativeRow: range.tl.row,
        nativeColOff: inset,
        nativeRowOff: inset,
      },
      br: {
        nativeCol: range.br.col,
        nativeRow: range.br.row,
        nativeColOff: -inset,
        nativeRowOff: -inset,
      },
      editAs: "twoCell",
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}