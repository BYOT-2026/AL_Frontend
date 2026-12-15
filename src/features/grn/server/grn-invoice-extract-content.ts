import type { FilePart, TextPart } from "ai";

import {
  isGrnInvoiceBinaryDocumentMediaType,
  isGrnInvoiceSpreadsheetMediaType,
} from "@/features/grn/model/grn-invoice-attach";
import { grnInvoiceSpreadsheetToText } from "@/features/grn/server/grn-invoice-spreadsheet-text";

export async function buildGrnInvoiceExtractUserContent(input: {
  bytes: Buffer;
  mediaType: string;
  extractionPrompt: string;
}): Promise<Array<TextPart | FilePart>> {
  const promptPart: TextPart = { type: "text", text: input.extractionPrompt };

  if (isGrnInvoiceSpreadsheetMediaType(input.mediaType)) {
    let sheetText: string;
    if (input.mediaType === "text/csv") {
      sheetText = input.bytes.toString("utf-8").trim();
    } else {
      sheetText = grnInvoiceSpreadsheetToText(input.bytes);
    }
    if (!sheetText) {
      throw new Error("EMPTY_SPREADSHEET");
    }
    return [
      promptPart,
      {
        type: "text",
        text: `Invoice spreadsheet (tab-separated rows):\n\n${sheetText}`,
      },
    ];
  }

  if (isGrnInvoiceBinaryDocumentMediaType(input.mediaType)) {
    return [
      promptPart,
      {
        type: "file",
        mediaType: input.mediaType,
        data: { type: "data", data: input.bytes },
      },
    ];
  }

  throw new Error("UNSUPPORTED_MEDIA");
}