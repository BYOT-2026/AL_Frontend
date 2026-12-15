import type { GrnFormLineValues } from "@/features/grn/model/grn-form.schema";

export function grnLineHasInvoiceCapture(line: GrnFormLineValues | undefined): boolean {
  if (!line) return false;
  return Boolean(
    line.invoiceLabel?.trim() ||
      line.invoiceQty?.trim() ||
      line.supplierCode?.trim()
  );
}

/** Invoice-captured line with no mapped item master row. */
export function isGrnCaptureLineUnmatched(line: GrnFormLineValues): boolean {
  return grnLineHasInvoiceCapture(line) && line.itemId.trim() === "";
}

/** Invoice-captured line mapped to an item (OCR or user). */
export function isGrnCaptureLineMatched(line: GrnFormLineValues): boolean {
  return grnLineHasInvoiceCapture(line) && line.itemId.trim() !== "";
}

export type GrnInvoiceQtySummary = {
  /** Lines mapped to an item master row (inward-eligible). */
  totalItemCount: number;
  matchedItemCount: number;
  unmatchedItemCount: number;
  invoicedQty: number;
  inwardQty: number;
  excludedQty: number;
};

export function summarizeGrnInvoiceQty(
  lines: GrnFormLineValues[]
): GrnInvoiceQtySummary {
  let totalItemCount = 0;
  let matchedItemCount = 0;
  let unmatchedItemCount = 0;
  let invoicedQty = 0;
  let inwardQty = 0;
  let excludedQty = 0;

  for (const line of lines) {
    if (line.itemId.trim() !== "") {
      totalItemCount += 1;
    }
    const invoiceLineQty = parseDisplayQty(line.invoiceQty);
    const inwardLineQty = parseDisplayQty(line.qty);
    const isUnmatched = isGrnCaptureLineUnmatched(line);

    if (isUnmatched) {
      unmatchedItemCount += 1;
      const excludedLineQty = invoiceLineQty ?? inwardLineQty;
      if (excludedLineQty != null) {
        invoicedQty += excludedLineQty;
        excludedQty += excludedLineQty;
      }
      continue;
    }

    if (isGrnCaptureLineMatched(line)) {
      matchedItemCount += 1;
    }

    if (invoiceLineQty != null) {
      invoicedQty += invoiceLineQty;
    } else if (inwardLineQty != null) {
      invoicedQty += inwardLineQty;
    }

    if (line.itemId.trim() && inwardLineQty != null) {
      inwardQty += inwardLineQty;
    }
  }

  return {
    totalItemCount,
    matchedItemCount,
    unmatchedItemCount,
    invoicedQty,
    inwardQty,
    excludedQty,
  };
}

function parseDisplayQty(raw: string | undefined): number | null {
  if (raw == null || raw.trim() === "") return null;
  const value = Number(raw.trim());
  return Number.isFinite(value) ? value : null;
}