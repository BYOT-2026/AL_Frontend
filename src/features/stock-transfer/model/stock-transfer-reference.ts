import { formatStockOpsDocumentId } from "@/lib/inventory/format-stock-ops-document-id";

export const STOCK_TRANSFER_NAMING_PREFIX = "TRF";

export function formatStockTransferNamingSeries(seriesNumber: number): string {
  if (!Number.isFinite(seriesNumber) || seriesNumber < 1) return "—";
  return `${STOCK_TRANSFER_NAMING_PREFIX}-${String(Math.trunc(seriesNumber)).padStart(3, "0")}`;
}

export type StockTransferListRowContext = {
  offset: number;
  index: number;
  total: number;
};

export function formatStockTransferListReference(
  transfer: { transferNumber: string },
  context: StockTransferListRowContext
): string {
  const wireReference = transfer.transferNumber.trim();
  if (wireReference) return formatStockOpsDocumentId(wireReference);

  const sequence = context.total - context.offset - context.index;
  if (sequence >= 1) {
    return formatStockTransferNamingSeries(sequence);
  }
  return "—";
}

export function pickStockTransferReferenceWire(
  dto: Record<string, unknown>
): string | null {
  for (const key of [
    "transfer_number",
    "reference",
    "name",
    "document_no",
    "series",
  ] as const) {
    const value = dto[key];
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return null;
}