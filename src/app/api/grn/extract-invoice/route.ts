/** POST multipart invoice file → structured GRN header/lines (Gemini). */
import { createGoogle } from "@ai-sdk/google";

import { resolveGrnInvoiceExtractModelIds } from "@/features/grn/server/resolve-grn-invoice-extract-models";
import { runGrnInvoiceExtraction } from "@/features/grn/server/run-grn-invoice-extraction";
import { resolveGrnInvoiceAttachMediaType } from "@/features/grn/model/grn-invoice-attach";
import { buildGrnInvoiceExtractUserContent } from "@/features/grn/server/grn-invoice-extract-content";
import { requireAuthPermission } from "@/features/auth/server/require-auth-permission";

const MAX_BYTES = 10 * 1024 * 1024;

const EXTRACTION_PROMPT = `You extract structured data from supplier invoice photos for a goods receipt note (GRN).
Return only fields visible on the invoice.
- supplier_name: vendor or seller name on the invoice
- invoice_number: supplier invoice / bill number
- invoice_date: ISO date YYYY-MM-DD when possible
- lines: each product line with description (product name only), part_number, and quantity (required when visible — number or decimal string, no units)

part_number rules:
- Use the 12-digit material / part number only (e.g. Signify: first 12-digit code in Material/Description, or the 12 digits after " - " in a long material string; Shrey Electro: the Part No. column, 12 digits, ignore a trailing letter like N).
- Never use EAN (13-digit barcode after "EAN:") or EOC (15-digit code after "EOC:") as part_number.
- Leave part_number empty when no 12-digit part/material number exists on the line.

description rules:
- Product name / marketing text only. Do not include material codes, EAN, EOC, HSN, or SO/DN/SH reference lines.

For spreadsheet rows, map columns to the same fields when headers match (Part No., Description, Qty, etc.).`;

export async function POST(request: Request) {
  const auth = await requireAuthPermission(request, "grn.manage");
  if (!auth.ok) {
    return auth.response;
  }

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      {
        error: {
          code: "CONFIGURATION_ERROR",
          message:
            "Invoice capture is not configured. Add GOOGLE_GENERATIVE_AI_API_KEY on the server.",
        },
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json(
      { error: { code: "INVALID_BODY", message: "Expected multipart form data." } },
      { status: 400 }
    );
  }

  const fileValue = formData.get("file");
  if (!(fileValue instanceof File)) {
    return Response.json(
      { error: { code: "INVALID_BODY", message: "Missing invoice file." } },
      { status: 400 }
    );
  }

  const mediaType = resolveGrnInvoiceAttachMediaType({
    name: fileValue.name,
    type: fileValue.type,
  });
  if (!mediaType) {
    return Response.json(
      {
        error: {
          code: "INVALID_FILE",
          message:
            "Use a JPEG, PNG, WebP, PDF, Excel (.xlsx/.xls), or CSV invoice file.",
        },
      },
      { status: 400 }
    );
  }

  if (fileValue.size <= 0 || fileValue.size > MAX_BYTES) {
    return Response.json(
      {
        error: {
          code: "INVALID_FILE",
          message: "Invoice file must be between 1 byte and 10 MB.",
        },
      },
      { status: 400 }
    );
  }

  const modelIds = resolveGrnInvoiceExtractModelIds();
  const bytes = Buffer.from(await fileValue.arrayBuffer());

  const google = createGoogle({ apiKey });

  let userContent;
  try {
    userContent = await buildGrnInvoiceExtractUserContent({
      bytes,
      mediaType,
      extractionPrompt: EXTRACTION_PROMPT,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_SPREADSHEET") {
      return Response.json(
        {
          error: {
            code: "INVALID_FILE",
            message: "The spreadsheet has no readable rows.",
          },
        },
        { status: 400 }
      );
    }
    throw error;
  }

  try {
    const { extraction } = await runGrnInvoiceExtraction({
      google,
      modelIds,
      userContent,
    });

    return Response.json({
      extraction,
    });
  } catch (error) {
    const modelMessage = readGoogleApiErrorMessage(error);
    return Response.json(
      {
        error: {
          code: "EXTRACTION_FAILED",
          message: modelMessage
            ? modelMessage
            : "Could not read the invoice file. Try another file or a clearer scan.",
        },
      },
      { status: 502 }
    );
  }
}

function readGoogleApiErrorMessage(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const withData = error as {
    data?: { error?: { message?: string } };
    message?: string;
  };
  const fromData = withData.data?.error?.message?.trim();
  if (fromData) return fromData;
  const message = withData.message?.trim();
  return message || null;
}