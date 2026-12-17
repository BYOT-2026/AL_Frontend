import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import { quotationResolvedGstRateForCatalogKey } from "@/features/quotation/model/quotation-catalog-hints";
import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import {
  formatGstRateForDisplay,
  formatGstRateSelectLabel,
} from "@/lib/masters/format-gst-rate";

export type QuotationLineGstBreakdownDisplay = {
  gstRate: string;
  gstValue: string;
};

const EMPTY_GST_BREAKDOWN: QuotationLineGstBreakdownDisplay = {
  gstRate: "—",
  gstValue: "—",
};

function parseDisplayMoney(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "—") return null;
  const normalized = trimmed.replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function parseGstRatePercent(value: string | null | undefined): number | null {
  const digits = formatGstRateForDisplay(value ?? "");
  if (digits === "") return null;
  const n = Number(digits);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function quotationCatalogKeyHasGstRate(
  catalogKey: string,
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = []
): boolean {
  const key = catalogKey.trim();
  if (!key || !parseCatalogItemKey(key)) return true;
  const rate = quotationResolvedGstRateForCatalogKey(key, hints, tempItems);
  return parseGstRatePercent(rate) != null;
}

/** Form line indexes that need a catalog GST rate when breakdown is enabled. */
export function quotationFormLineIndexesMissingGstRate(
  lines: readonly QuotationLineFormValues[],
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = []
): number[] {
  const missing: number[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    const key = line.catalogItemKey?.trim() ?? "";
    if (!key || !parseCatalogItemKey(key)) continue;
    if (!quotationCatalogKeyHasGstRate(key, hints, tempItems)) {
      missing.push(i);
    }
  }
  return missing;
}

export type QuotationGstBreakdownGatePurpose = "submit" | "download";

export function quotationGstBreakdownGateMessage(
  enableGstBreakdown: boolean,
  lines: readonly QuotationLineFormValues[],
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = [],
  purpose: QuotationGstBreakdownGatePurpose = "submit"
): string {
  if (!enableGstBreakdown) return "";
  const missingCount = quotationFormLineIndexesMissingGstRate(
    lines,
    hints,
    tempItems
  ).length;
  if (missingCount <= 0) return "";
  if (purpose === "download") {
    return missingCount === 1
      ? "One line has no GST rate on its item. Fix it before downloading."
      : `${missingCount} lines have no GST rate on their items. Fix them before downloading.`;
  }
  return quotationGstRateGapUserMessage(missingCount);
}

/** @deprecated Use `quotationGstBreakdownGateMessage` with purpose `"submit"`. */
export function quotationGstBreakdownSubmitExportMessage(
  enableGstBreakdown: boolean,
  lines: readonly QuotationLineFormValues[],
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = []
): string {
  return quotationGstBreakdownGateMessage(
    enableGstBreakdown,
    lines,
    hints,
    tempItems,
    "submit"
  );
}

/** Parent line row ids that need a catalog GST rate when breakdown is enabled. */
export function quotationUiRowIdsMissingGstRate(
  rows: readonly QuotationUiRow[],
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = []
): string[] {
  const missing: string[] = [];
  for (const row of rows) {
    if (row.isSplitChild) continue;
    const key = row.catalogItemKey.trim();
    if (!key || !parseCatalogItemKey(key)) continue;
    if (
      !quotationCatalogKeyHasGstRate(key, hints, tempItems)
    ) {
      missing.push(row.id);
    }
  }
  return missing;
}

export function quotationGstRateGapUserMessage(missingLineCount: number): string {
  if (missingLineCount <= 0) return "";
  return missingLineCount === 1
    ? "One line has no GST rate on its item. Highlighted cells need a rate from the item master."
    : `${missingLineCount} lines have no GST rate on their items. Highlighted cells need a rate from the item master.`;
}

/**
 * Display-only GST rate and tax component from catalog rate and line amount.
 * Line amount is treated as GST-inclusive (e.g. qty × DLP/price includes tax).
 */
export function quotationLineGstBreakdownForDisplay(
  lineAmountDisplay: string,
  gstRate: string | null | undefined
): QuotationLineGstBreakdownDisplay {
  const amount = parseDisplayMoney(lineAmountDisplay);
  const rate = parseGstRatePercent(gstRate);

  if (rate == null) {
    return EMPTY_GST_BREAKDOWN;
  }

  const gstRateLabel = formatGstRateSelectLabel(gstRate);
  if (amount == null) {
    return {
      gstRate: gstRateLabel,
      gstValue: "—",
    };
  }

  const gstValue =
    rate === 0 ? 0 : (amount * rate) / (100 + rate);

  return {
    gstRate: gstRateLabel,
    gstValue: formatCatalogMoneyForDisplay(gstValue.toFixed(2)),
  };
}