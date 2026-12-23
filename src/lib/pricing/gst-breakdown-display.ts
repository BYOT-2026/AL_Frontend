import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import {
  formatGstRateForDisplay,
  formatGstRateSelectLabel,
} from "@/lib/masters/format-gst-rate";

export type LineGstBreakdownDisplay = {
  gstRate: string;
  gstValue: string;
};

const EMPTY_GST_BREAKDOWN: LineGstBreakdownDisplay = {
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

/**
 * Display-only GST rate and tax component from a GST rate and line amount.
 * Line amount is treated as GST-inclusive.
 */
export function lineGstBreakdownForDisplay(
  lineAmountDisplay: string,
  gstRate: string | null | undefined
): LineGstBreakdownDisplay {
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

  const gstValue = rate === 0 ? 0 : (amount * rate) / (100 + rate);

  return {
    gstRate: gstRateLabel,
    gstValue: formatCatalogMoneyForDisplay(gstValue.toFixed(2)),
  };
}
