import { quotationExportExcelBlob } from "@/features/quotation/export/quotation-export-excel";
import { quotationExportPdfBlob } from "@/features/quotation/export/quotation-export-pdf";
import type { QuotationExportDocument } from "@/features/quotation/model/quotation-export-document";
export type QuotationExportFormat = "pdf" | "excel";

function triggerBrowserFileDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function downloadQuotationExportDocument(
  exportDocument: QuotationExportDocument,
  format: QuotationExportFormat,
  filenameBase: string
): Promise<void> {
  const safeBase =
    filenameBase.trim().replace(/[^\w.-]+/g, "_") || "quotation";
  if (format === "excel") {
    const blob = await quotationExportExcelBlob(exportDocument);
    triggerBrowserFileDownload(blob, `${safeBase}.xlsx`);
    return;
  }
  const blob = await quotationExportPdfBlob(exportDocument);
  triggerBrowserFileDownload(blob, `${safeBase}.pdf`);
}