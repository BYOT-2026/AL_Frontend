import type { QuotationExportSheetDocumentLayout } from "@/features/quotation/export/quotation-export-excel-document-layout";
import {
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX,
  QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN,
} from "@/features/quotation/export/quotation-export-excel-document-layout";
import type ExcelJS from "exceljs";

/** Minimum width (character units) for each column in the logo span. */
export const QUOTATION_EXPORT_EXCEL_BRAND_LOGO_COLUMN_WIDTH = 15;

/** DrawingML EMU inset (~2px at 96 dpi) so the picture does not cover cell borders. */
const EXCEL_IMAGE_BORDER_INSET_EMU = 19050;

export function applyQuotationExportExcelCompanyBrandLogo(
  worksheet: ExcelJS.Worksheet,
  workbook: ExcelJS.Workbook,
  layout: QuotationExportSheetDocumentLayout,
  logoBuffer: ArrayBuffer
): void {
  const imageId = workbook.addImage({
    buffer: logoBuffer,
    extension: "png",
  });

  for (let offset = 0; offset < QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN; offset += 1) {
    const columnIndex =
      QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX + offset + 1;
    worksheet.getColumn(columnIndex).width = Math.max(
      worksheet.getColumn(columnIndex).width ?? 0,
      QUOTATION_EXPORT_EXCEL_BRAND_LOGO_COLUMN_WIDTH
    );
  }

  const { startRow: topRow, endRow } = layout.companyLetterheadBlock;
  const bottomRow = endRow + 1;
  const logoRightCol =
    QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX +
    QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_SPAN;

  worksheet.addImage(imageId, {
    tl: {
      nativeCol: QUOTATION_EXPORT_EXCEL_COMPANY_LOGO_COLUMN_INDEX,
      nativeRow: topRow,
      nativeColOff: EXCEL_IMAGE_BORDER_INSET_EMU,
      nativeRowOff: EXCEL_IMAGE_BORDER_INSET_EMU,
    },
    br: {
      nativeCol: logoRightCol,
      nativeRow: bottomRow,
      nativeColOff: -EXCEL_IMAGE_BORDER_INSET_EMU,
      nativeRowOff: -EXCEL_IMAGE_BORDER_INSET_EMU,
    },
    editAs: "twoCell",
  });
}