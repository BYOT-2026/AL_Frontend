import type { InvoiceExtraction } from "@/features/grn/model/invoice-extraction.schema";
import { resolveGrnInvoiceAttachMediaType } from "@/features/grn/model/grn-invoice-attach";

type ExtractGrnInvoiceSuccess = {
  extraction: InvoiceExtraction;
};

type ExtractGrnInvoiceErrorBody = {
  error?: { message?: string; code?: string };
};

export async function extractGrnInvoiceFromFile(
  file: File
): Promise<InvoiceExtraction> {
  if (!resolveGrnInvoiceAttachMediaType(file)) {
    throw new Error(
      "Use a JPEG, PNG, WebP, PDF, Excel (.xlsx/.xls), or CSV invoice file."
    );
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/grn/extract-invoice", {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  const body = (await response.json().catch(() => null)) as
    | ExtractGrnInvoiceSuccess
    | ExtractGrnInvoiceErrorBody
    | null;

  if (!response.ok) {
    const message =
      body &&
      "error" in body &&
      typeof body.error?.message === "string"
        ? body.error.message
        : "Could not read invoice file.";
    throw new Error(message);
  }

  if (!body || !("extraction" in body)) {
    throw new Error("Invoice extraction returned an unexpected response.");
  }

  return body.extraction;
}