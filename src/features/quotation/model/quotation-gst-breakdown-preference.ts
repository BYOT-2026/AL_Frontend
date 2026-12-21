import { z } from "zod";

const STORAGE_PREFIX = "lumitrack:quotation-gst-breakdown:";

const storedSchema = z.object({
  enableGstBreakdown: z.boolean(),
});

function storageKey(quotationId: string): string {
  return `${STORAGE_PREFIX}${quotationId}`;
}

export function readQuotationGstBreakdownPreference(
  quotationId: string
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(storageKey(quotationId));
    if (!raw) return false;
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.enableGstBreakdown : false;
  } catch {
    return false;
  }
}

export function writeQuotationGstBreakdownPreference(
  quotationId: string,
  enableGstBreakdown: boolean
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      storageKey(quotationId),
      JSON.stringify({ enableGstBreakdown })
    );
  } catch {
    // Quota or private mode — session state still applies.
  }
}