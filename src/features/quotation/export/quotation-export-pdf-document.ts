import { splitQuotationExportAddressLines } from "@/features/quotation/export/quotation-export-excel-document-layout";
import {
  drawQuotationExportPdfContactIcon,
  type QuotationExportPdfContactIconKind,
} from "@/features/quotation/export/quotation-export-pdf-icons";
import type { QuotationExportImageAsset } from "@/features/quotation/export/quotation-export-pdf-images";
import {
  QUOTATION_EXPORT_PDF_AFTER_LETTERHEAD_GAP_PT,
  QUOTATION_EXPORT_PDF_COLORS,
  QUOTATION_EXPORT_PDF_MARGIN_BOTTOM_PT,
  QUOTATION_EXPORT_PDF_MARGIN_X_PT,
} from "@/features/quotation/export/quotation-export-pdf-theme";
import type { QuotationExportDocument } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportPartyBlock } from "@/features/quotation/model/quotation-export-party";
import type { jsPDF } from "jspdf";

export type QuotationExportPdfPageMetrics = {
  pageWidth: number;
  pageHeight: number;
  contentWidth: number;
  marginX: number;
};

export function resolveQuotationExportPdfPageMetrics(
  pdf: jsPDF
): QuotationExportPdfPageMetrics {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = QUOTATION_EXPORT_PDF_MARGIN_X_PT;
  return {
    pageWidth,
    pageHeight,
    marginX,
    contentWidth: pageWidth - marginX * 2,
  };
}

type QuotationExportPdfContactBlock = {
  kind: QuotationExportPdfContactIconKind;
  lines: string[];
};

function buildQuotationExportPdfCompanyContactBlocks(
  document: QuotationExportDocument
): QuotationExportPdfContactBlock[] {
  const blocks: QuotationExportPdfContactBlock[] = [
    { kind: "phone", lines: [document.companyMobile] },
  ];

  if (document.companyEmail) {
    blocks.push({ kind: "email", lines: [document.companyEmail] });
  }

  if (document.companyAddress) {
    blocks.push({
      kind: "address",
      lines: splitQuotationExportAddressLines(document.companyAddress),
    });
  }

  return blocks;
}

/** Logo column width in the PDF letterhead (image stretches to block height). */
const QUOTATION_EXPORT_PDF_LOGO_WIDTH_PT = 168;

const QUOTATION_EXPORT_PDF_LOGO_MIN_HEIGHT_PT = 88;

type QuotationExportPdfContactRenderLine = {
  icon: QuotationExportPdfContactIconKind | null;
  text: string;
};

function layoutQuotationExportPdfCompanyContactLines(
  pdf: jsPDF,
  document: QuotationExportDocument,
  textWrapMaxPt: number
): QuotationExportPdfContactRenderLine[] {
  const lines: QuotationExportPdfContactRenderLine[] = [];
  const blocks = buildQuotationExportPdfCompanyContactBlocks(document);

  for (const block of blocks) {
    const wrapped = block.lines.flatMap((line) =>
      pdf.splitTextToSize(line, textWrapMaxPt)
    );
    wrapped.forEach((text, lineIndex) => {
      lines.push({
        icon: lineIndex === 0 ? block.kind : null,
        text,
      });
    });
  }

  return lines;
}

export function drawQuotationExportPdfLetterhead(
  pdf: jsPDF,
  document: QuotationExportDocument,
  metrics: QuotationExportPdfPageMetrics,
  startY: number,
  logo: QuotationExportImageAsset | null
): number {
  const blockRight = metrics.pageWidth - metrics.marginX;
  const iconColWidth = 14;
  const iconSize = 10;
  const iconGap = 7;
  const rowGap = 3;
  const textWrapMaxPt = 210;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.muted);

  const renderLines = layoutQuotationExportPdfCompanyContactLines(
    pdf,
    document,
    textWrapMaxPt
  );

  let maxTextWidth = 0;
  for (const line of renderLines) {
    maxTextWidth = Math.max(maxTextWidth, pdf.getTextWidth(line.text));
  }

  const blockWidth = iconColWidth + iconGap + maxTextWidth;
  const blockLeft = blockRight - blockWidth;
  const textX = blockLeft + iconColWidth + iconGap;
  const iconCenterX = blockLeft + iconColWidth / 2;

  let textY = startY + 10;
  let previousIcon: QuotationExportPdfContactIconKind | null = null;

  for (const line of renderLines) {
    if (line.icon) {
      if (previousIcon !== null) {
        textY += rowGap + 4;
      }
      drawQuotationExportPdfContactIcon(
        pdf,
        line.icon,
        iconCenterX,
        textY - 2,
        iconSize
      );
      previousIcon = line.icon;
    }
    pdf.text(line.text, textX, textY);
    textY += 11.5;
  }

  const contactBottom = textY - 4;
  const logoHeight = Math.max(
    QUOTATION_EXPORT_PDF_LOGO_MIN_HEIGHT_PT,
    contactBottom - startY
  );
  const blockBottom = Math.max(startY + logoHeight, contactBottom);

  if (logo) {
    const inset = 3;
    pdf.addImage(
      logo.dataUrl,
      logo.format,
      metrics.marginX + inset,
      startY + inset,
      QUOTATION_EXPORT_PDF_LOGO_WIDTH_PT - inset * 2,
      blockBottom - startY - inset * 2
    );
  }

  pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.brandGold);
  pdf.setLineWidth(1.25);
  pdf.line(
    metrics.marginX,
    blockBottom + 10,
    metrics.pageWidth - metrics.marginX,
    blockBottom + 10
  );

  return blockBottom + QUOTATION_EXPORT_PDF_AFTER_LETTERHEAD_GAP_PT;
}

export function drawQuotationExportPdfTitleRow(
  pdf: jsPDF,
  metrics: QuotationExportPdfPageMetrics,
  y: number
): number {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.ink);
  pdf.text("Quotation", metrics.marginX, y);

  const titleWidth = pdf.getTextWidth("Quotation");
  pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.brandGold);
  pdf.setLineWidth(1.1);
  pdf.line(metrics.marginX, y + 3, metrics.marginX + titleWidth, y + 3);

  return y + 12;
}

export function drawQuotationExportPdfPartyPanel(
  pdf: jsPDF,
  party: QuotationExportPartyBlock,
  metrics: QuotationExportPdfPageMetrics,
  panelTopY: number
): number {
  const panelWidth = 228;
  const paddingX = 12;
  const paddingY = 10;
  const panelX = metrics.pageWidth - metrics.marginX - panelWidth;
  const innerWidth = panelWidth - paddingX * 2;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  const nameLines = pdf.splitTextToSize(party.name, innerWidth);

  const detailLineCount = party.gstin ? 2 : 1;
  const panelHeight =
    paddingY * 2 + 11 + 15 + nameLines.length * 13 + 4 + detailLineCount * 13;

  pdf.setFillColor(...QUOTATION_EXPORT_PDF_COLORS.brandGoldLight);
  pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.brandGold);
  pdf.setLineWidth(0.6);
  pdf.roundedRect(panelX, panelTopY, panelWidth, panelHeight, 4, 4, "FD");

  let cursorY = panelTopY + paddingY + 11;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.label);
  pdf.text("PREPARED FOR", panelX + paddingX, cursorY);

  cursorY += 15;
  pdf.setFontSize(11);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.ink);
  pdf.text(nameLines, panelX + paddingX, cursorY);
  cursorY += nameLines.length * 13 + 4;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.muted);
  pdf.text(`Mobile  ${party.mobile}`, panelX + paddingX, cursorY);
  cursorY += 13;

  if (party.gstin) {
    pdf.text(`GSTIN  ${party.gstin}`, panelX + paddingX, cursorY);
  }

  return panelTopY + panelHeight;
}

export function drawQuotationExportPdfTableSectionHeading(
  pdf: jsPDF,
  title: string,
  x: number,
  y: number
): number {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.ink);
  const label = title.toUpperCase();
  pdf.text(label, x, y);

  const labelWidth = pdf.getTextWidth(label);
  pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.brandGold);
  pdf.setLineWidth(0.85);
  pdf.line(x, y + 3, x + labelWidth, y + 3);

  return y + 14;
}

export function drawQuotationExportPdfTermsBlock(
  pdf: jsPDF,
  terms: string,
  metrics: QuotationExportPdfPageMetrics,
  startY: number
): void {
  const headingY = startY;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.ink);
  pdf.text("TERMS & CONDITIONS", metrics.marginX, headingY);

  const ruleY = headingY + 4;
  pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.brandGold);
  pdf.setLineWidth(0.85);
  pdf.line(
    metrics.marginX,
    ruleY,
    metrics.marginX + pdf.getTextWidth("TERMS & CONDITIONS"),
    ruleY
  );

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.muted);
  const body = terms.trim() || "—";
  const wrapped = pdf.splitTextToSize(body, metrics.contentWidth);
  pdf.text(wrapped, metrics.marginX, headingY + 12);
}

export function drawQuotationExportPdfPageFooters(
  pdf: jsPDF,
  metrics: QuotationExportPdfPageMetrics,
  companyLine: string
): void {
  const pageCount = pdf.getNumberOfPages();

  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    const footerY = metrics.pageHeight - QUOTATION_EXPORT_PDF_MARGIN_BOTTOM_PT + 10;

    pdf.setDrawColor(...QUOTATION_EXPORT_PDF_COLORS.rule);
    pdf.setLineWidth(0.35);
    pdf.line(
      metrics.marginX,
      footerY - 8,
      metrics.pageWidth - metrics.marginX,
      footerY - 8
    );

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...QUOTATION_EXPORT_PDF_COLORS.label);
    pdf.text(companyLine, metrics.marginX, footerY);
    pdf.text(
      `Page ${page} of ${pageCount}`,
      metrics.pageWidth - metrics.marginX,
      footerY,
      { align: "right" }
    );
  }
}