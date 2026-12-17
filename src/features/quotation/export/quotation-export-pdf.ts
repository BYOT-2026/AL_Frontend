import { QUOTATION_EXPORT_BRAND_LOGO_PATH } from "@/features/quotation/export/quotation-export-brand-logo";
import {
  drawQuotationExportPdfLetterhead,
  drawQuotationExportPdfPageFooters,
  drawQuotationExportPdfPartyPanel,
  drawQuotationExportPdfTableSectionHeading,
  drawQuotationExportPdfTermsBlock,
  drawQuotationExportPdfTitleRow,
  resolveQuotationExportPdfPageMetrics,
} from "@/features/quotation/export/quotation-export-pdf-document";
import {
  buildQuotationExportPdfLineTableOptions,
  quotationExportPdfTableSectionTitle,
} from "@/features/quotation/export/quotation-export-pdf-tables";
import {
  QUOTATION_EXPORT_PDF_BEFORE_TABLES_GAP_PT,
  QUOTATION_EXPORT_PDF_BETWEEN_TABLES_GAP_PT,
  QUOTATION_EXPORT_PDF_MARGIN_BOTTOM_PT,
  QUOTATION_EXPORT_PDF_MARGIN_TOP_PT,
} from "@/features/quotation/export/quotation-export-pdf-theme";
import type { QuotationExportDocument } from "@/features/quotation/model/quotation-export-document";
import { QUOTATION_EXPORT_IMAGE_COLUMN_HEADER } from "@/features/quotation/model/quotation-export-document";
import {
  loadQuotationExportImageAsset,
  loadQuotationExportImageAssetMap,
  type QuotationExportImageAsset,
} from "@/features/quotation/export/quotation-export-pdf-images";

const EXPORT_TABLE_IMAGE_CELL_SIZE_PT = 52;

export async function quotationExportPdfBlob(
  document: QuotationExportDocument
): Promise<Blob> {
  const [{ jsPDF }, autoTableModule, brandLogo] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    loadQuotationExportImageAsset(QUOTATION_EXPORT_BRAND_LOGO_PATH),
  ]);
  const autoTable = autoTableModule.default;

  const imageUrls = document.tables.flatMap((table) =>
    table.rows.map((row) => row.imageUrl)
  );
  const imageByUrl = await loadQuotationExportImageAssetMap(imageUrls);

  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const metrics = resolveQuotationExportPdfPageMetrics(pdf);
  let cursorY = QUOTATION_EXPORT_PDF_MARGIN_TOP_PT;

  cursorY = drawQuotationExportPdfLetterhead(
    pdf,
    document,
    metrics,
    cursorY,
    brandLogo
  );

  const titleRowY = cursorY;
  cursorY = drawQuotationExportPdfTitleRow(pdf, metrics, cursorY);
  const partyBottom = drawQuotationExportPdfPartyPanel(
    pdf,
    document.party,
    metrics,
    titleRowY - 4
  );
  cursorY = Math.max(
    cursorY + 4,
    partyBottom + QUOTATION_EXPORT_PDF_BEFORE_TABLES_GAP_PT
  );

  for (const table of document.tables) {
    cursorY = ensureQuotationExportPdfSpace(pdf, metrics, cursorY, 96);

    const sectionTitle = quotationExportPdfTableSectionTitle(table.title);
    cursorY = drawQuotationExportPdfTableSectionHeading(
      pdf,
      sectionTitle,
      metrics.marginX,
      cursorY
    );

    const imageColumnIndex = table.columnHeaders.findIndex(
      (header) => header === QUOTATION_EXPORT_IMAGE_COLUMN_HEADER
    );

    autoTable(pdf, {
      ...buildQuotationExportPdfLineTableOptions(
        table,
        metrics,
        cursorY,
        imageColumnIndex,
        EXPORT_TABLE_IMAGE_CELL_SIZE_PT
      ),
      willDrawCell: (data) => {
        if (data.section !== "body" || imageColumnIndex < 0) return;
        if (data.column.index !== imageColumnIndex) return;
        data.cell.text = [];
      },
      didDrawCell: (data) => {
        if (data.section !== "body" || imageColumnIndex < 0) return;
        if (data.column.index !== imageColumnIndex) return;
        const row = table.rows[data.row.index];
        const image = row?.imageUrl
          ? imageByUrl.get(row.imageUrl)
          : undefined;
        if (!image || !data.cell) return;
        drawQuotationExportPdfTableImage(pdf, image, data.cell);
      },
    });

    cursorY =
      getQuotationExportPdfAfterTableY(pdf, cursorY) +
      QUOTATION_EXPORT_PDF_BETWEEN_TABLES_GAP_PT;
  }

  cursorY = ensureQuotationExportPdfSpace(pdf, metrics, cursorY, 72);

  drawQuotationExportPdfTermsBlock(
    pdf,
    document.termsAndConditions,
    metrics,
    cursorY
  );

  drawQuotationExportPdfPageFooters(pdf, metrics, document.companyTitle);

  return pdf.output("blob");
}

function getQuotationExportPdfAfterTableY(
  pdf: import("jspdf").jsPDF,
  fallbackY: number
): number {
  const lastTable = (pdf as unknown as { lastAutoTable?: { finalY: number } })
    .lastAutoTable;
  return lastTable?.finalY ?? fallbackY;
}

function ensureQuotationExportPdfSpace(
  pdf: import("jspdf").jsPDF,
  metrics: ReturnType<typeof resolveQuotationExportPdfPageMetrics>,
  cursorY: number,
  neededPt: number
): number {
  if (
    cursorY + neededPt <=
    metrics.pageHeight - QUOTATION_EXPORT_PDF_MARGIN_BOTTOM_PT
  ) {
    return cursorY;
  }
  pdf.addPage();
  return QUOTATION_EXPORT_PDF_MARGIN_TOP_PT;
}

function drawQuotationExportPdfTableImage(
  pdf: import("jspdf").jsPDF,
  image: QuotationExportImageAsset,
  cell: { x: number; y: number; width: number; height: number }
): void {
  const inset = 1;
  const maxSide = Math.max(cell.width - inset * 2, cell.height - inset * 2, 1);
  const width = Math.min(cell.width - inset * 2, maxSide);
  const height = Math.min(cell.height - inset * 2, maxSide);
  const offsetX = cell.x + (cell.width - width) / 2;
  const offsetY = cell.y + (cell.height - height) / 2;
  pdf.addImage(image.dataUrl, image.format, offsetX, offsetY, width, height);
}