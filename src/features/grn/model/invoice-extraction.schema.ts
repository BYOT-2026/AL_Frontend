import { z } from "zod";

import {
  grnInvoiceMaterialDisplayDescription,
  resolveGrnInvoiceLinePartNumber,
} from "@/features/grn/model/grn-invoice-identifiers";

/** Wire shape returned from Gemini via `generateObject`. */
export const invoiceExtractionLineSchema = z.object({
  description: z.string(),
  part_number: z.string().nullable().optional(),
  supplier_code: z.string().nullable().optional(),
  quantity: z.union([z.string(), z.number()]).nullable().optional(),
});

export const invoiceExtractionSchema = z.object({
  supplier_name: z.string().nullable(),
  invoice_number: z.string().nullable(),
  invoice_date: z.string().nullable(),
  lines: z.array(invoiceExtractionLineSchema),
});

export type InvoiceExtractionDto = z.infer<typeof invoiceExtractionSchema>;

export type InvoiceExtractionLine = {
  description: string;
  supplierCode: string | null;
  quantity: string | null;
};

export type InvoiceExtraction = {
  supplierName: string | null;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  lines: InvoiceExtractionLine[];
};

export function normalizeInvoiceExtraction(
  dto: InvoiceExtractionDto
): InvoiceExtraction {
  return {
    supplierName: dto.supplier_name?.trim() || null,
    invoiceNumber: dto.invoice_number?.trim() || null,
    invoiceDate: normalizeInvoiceDate(dto.invoice_date),
    lines: dto.lines.map((line) => {
      const rawDescription = line.description.trim();
      const supplierCode = resolveGrnInvoiceLinePartNumber({
        partNumber: line.part_number,
        legacySupplierCode: line.supplier_code,
        description: rawDescription,
      });
      return {
        description: grnInvoiceMaterialDisplayDescription(
          rawDescription,
          supplierCode
        ),
        supplierCode,
        quantity: sanitizeExtractedQty(coerceQuantityInput(line.quantity)),
      };
    }),
  };
}

function normalizeInvoiceDate(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (!Number.isFinite(parsed)) return null;
  const date = new Date(parsed);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function coerceQuantityInput(
  raw: string | number | null | undefined
): string | null {
  if (raw == null) return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? String(raw) : null;
  }
  return raw.trim() || null;
}

function sanitizeExtractedQty(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const normalized = raw
    .trim()
    .replace(/,/g, "")
    .replace(/[^\d.]/g, "");
  if (!/^\d+(\.\d{1,3})?$/.test(normalized)) return null;
  return normalized;
}