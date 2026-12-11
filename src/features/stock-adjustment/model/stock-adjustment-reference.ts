import { formatStockOpsDocumentId } from "@/lib/inventory/format-stock-ops-document-id";

export const STOCK_ADJUSTMENT_NAMING_PREFIX = "ADJ";

export function formatStockAdjustmentNamingSeries(seriesNumber: number): string {
  if (!Number.isFinite(seriesNumber) || seriesNumber < 1) return "—";
  return `${STOCK_ADJUSTMENT_NAMING_PREFIX}-${String(Math.trunc(seriesNumber)).padStart(3, "0")}`;
}

export type StockAdjustmentListRowContext = {
  offset: number;
  index: number;
  total: number;
};

/**
 * Prefer server-issued reference; until the API returns one, derive ADJ-### from
 * list position (newest-first pages: highest number on the first row).
 */
export function formatStockAdjustmentListReference(
  adjustment: { reference: string | null },
  context: StockAdjustmentListRowContext
): string {
  const wireReference = adjustment.reference?.trim();
  if (wireReference) return formatStockOpsDocumentId(wireReference);

  const sequence = context.total - context.offset - context.index;
  if (sequence >= 1) {
    return formatStockAdjustmentNamingSeries(sequence);
  }
  return "—";
}

/** Read naming-series / reference fields from flexible API payloads. */
export function pickStockAdjustmentReferenceWire(
  dto: Record<string, unknown>
): string | null {
  for (const key of [
    "adjustment_number",
    "reference",
    "name",
    "document_no",
    "adjustment_no",
    "series",
  ] as const) {
    const value = dto[key];
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return null;
}