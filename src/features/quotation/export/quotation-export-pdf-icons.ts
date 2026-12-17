import { QUOTATION_EXPORT_PDF_COLORS } from "@/features/quotation/export/quotation-export-pdf-theme";
import type { jsPDF } from "jspdf";

export type QuotationExportPdfContactIconKind = "phone" | "email" | "address";

/** Filled contact icons (readable at print size). */
export function drawQuotationExportPdfContactIcon(
  pdf: jsPDF,
  kind: QuotationExportPdfContactIconKind,
  centerX: number,
  centerY: number,
  size: number
): void {
  const fill = QUOTATION_EXPORT_PDF_COLORS.brandGold;
  const stroke = QUOTATION_EXPORT_PDF_COLORS.ink;
  pdf.setFillColor(...fill);
  pdf.setDrawColor(...stroke);
  pdf.setLineWidth(0.85);

  const half = size / 2;

  if (kind === "phone") {
    const w = size * 0.48;
    const h = size * 0.88;
    const x = centerX - w / 2;
    const y = centerY - h / 2;
    pdf.roundedRect(x, y, w, h, 2, 2, "FD");
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.65);
    pdf.line(centerX - w * 0.16, y + h - 2.4, centerX + w * 0.16, y + h - 2.4);
    return;
  }

  if (kind === "email") {
    const w = size * 0.95;
    const h = size * 0.68;
    const x = centerX - w / 2;
    const y = centerY - h / 2;
    pdf.rect(x, y, w, h, "FD");
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.7);
    pdf.line(x + 1, y + 1.2, centerX, y + h * 0.55);
    pdf.line(x + w - 1, y + 1.2, centerX, y + h * 0.55);
    return;
  }

  const pinR = size * 0.26;
  const headY = centerY - pinR * 0.55;
  pdf.circle(centerX, headY, pinR, "FD");
  const tipY = centerY + half * 0.92;
  const baseY = centerY + pinR * 0.05;
  pdf.setFillColor(...fill);
  pdf.lines(
    [
      [centerX - pinR * 1.15, baseY],
      [centerX, tipY],
      [centerX + pinR * 1.15, baseY],
    ],
    centerX,
    centerY,
    [1, 1],
    "F",
    true
  );
  pdf.setDrawColor(...stroke);
  pdf.circle(centerX, headY, pinR * 0.42, "FD");
  pdf.setFillColor(255, 255, 255);
  pdf.circle(centerX, headY, pinR * 0.2, "F");
}