import { GRN_INVOICE_EXTRACT_DEFAULT_MODEL } from "@/features/grn/server/grn-invoice-extract-model-defaults";
import { isAllowedGeminiModelId } from "@/lib/settings/gemini-model-setting-value";

export { GRN_INVOICE_EXTRACT_DEFAULT_MODEL };

function envModelId(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value || !isAllowedGeminiModelId(value)) return undefined;
  return value;
}

/**
 * Ordered model ids for invoice extraction: primary env, then fallback env, then code defaults.
 * Configure on Vercel: `GRN_INVOICE_EXTRACT_MODEL`, `GRN_INVOICE_EXTRACT_FALLBACK_MODEL`.
 */
export function resolveGrnInvoiceExtractModelIds(): string[] {
  const primary =
    envModelId("GRN_INVOICE_EXTRACT_MODEL") ?? GRN_INVOICE_EXTRACT_DEFAULT_MODEL;

  const fallback = envModelId("GRN_INVOICE_EXTRACT_FALLBACK_MODEL");

  const chain: string[] = [primary];
  if (fallback && fallback !== primary) {
    chain.push(fallback);
  }
  return chain;
}