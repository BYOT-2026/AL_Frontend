import type { createGoogle } from "@ai-sdk/google";
import { generateObject } from "ai";
import type { FilePart, TextPart } from "ai";

import {
  invoiceExtractionSchema,
  normalizeInvoiceExtraction,
  type InvoiceExtraction,
} from "@/features/grn/model/invoice-extraction.schema";

export async function runGrnInvoiceExtraction(input: {
  google: ReturnType<typeof createGoogle>;
  modelIds: string[];
  userContent: Array<TextPart | FilePart>;
}): Promise<{ extraction: InvoiceExtraction; modelId: string }> {
  if (input.modelIds.length === 0) {
    throw new Error("No extraction models configured");
  }

  let lastError: unknown;
  for (const modelId of input.modelIds) {
    try {
      const { object } = await generateObject({
        model: input.google(modelId),
        schema: invoiceExtractionSchema,
        messages: [{ role: "user", content: input.userContent }],
      });
      return {
        extraction: normalizeInvoiceExtraction(object),
        modelId,
      };
    } catch (error) {
      lastError = error;
      console.error("GRN invoice extraction failed", { modelId, error });
    }
  }

  throw lastError ?? new Error("GRN invoice extraction failed");
}