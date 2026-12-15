import type { GrnFormLineValues } from "@/features/grn/model/grn-form.schema";
import { grnLineHasInvoiceCapture } from "@/features/grn/model/grn-invoice-qty-summary";
import {
  sanitizeGrnInvoicePartNumber,
  stripGrnInvoiceEanEocFromText,
} from "@/features/grn/model/grn-invoice-identifiers";

export function viewGrnInvoiceLine(lineValues: GrnFormLineValues | undefined): {
  isUnmatched: boolean;
  extractedName: string;
  extractedInvoiceQty: string;
  lineMatchStatus: "matched" | "unmatched" | "manual" | null;
  partNumber: string;
} {
  const extractedName = stripGrnInvoiceEanEocFromText(
    lineValues?.invoiceLabel?.trim() ?? ""
  );
  const extractedInvoiceQty = lineValues?.invoiceQty?.trim() ?? "";
  const partNumber = sanitizeGrnInvoicePartNumber(lineValues?.supplierCode) ?? "";
  const itemId = lineValues?.itemId?.trim() ?? "";
  const qty = lineValues?.qty?.trim() ?? "";
  const hasCapture = grnLineHasInvoiceCapture(lineValues);

  if (!hasCapture) {
    const isManualEntry = Boolean(itemId && qty);
    return {
      isUnmatched: false,
      extractedName,
      extractedInvoiceQty,
      lineMatchStatus: isManualEntry ? ("manual" as const) : null,
      partNumber,
    };
  }

  const isUnmatched = itemId === "";
  return {
    isUnmatched,
    extractedName,
    extractedInvoiceQty,
    lineMatchStatus: isUnmatched ? ("unmatched" as const) : ("matched" as const),
    partNumber,
  };
}

export function grnLinesShowInvoiceCaptureColumns(
  lines: GrnFormLineValues[] | undefined
): boolean {
  return (lines ?? []).some((line) => grnLineHasInvoiceCapture(line));
}