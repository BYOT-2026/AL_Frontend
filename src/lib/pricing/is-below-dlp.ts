import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";

/**
 * Display-only check: unit price under catalog DLP (warning badge, not a business rule).
 */
export function isUnitPriceBelowDlp(
  unitPrice: string,
  dlp: string | null | undefined
): boolean {
  const priceText = unitPrice.trim();
  const dlpText = dlp?.trim() ?? "";
  if (priceText === "" || dlpText === "") return false;

  if (!/^-?\d+(\.\d+)?$/.test(priceText) || !/^-?\d+(\.\d+)?$/.test(dlpText)) {
    return false;
  }

  const price = Number(priceText);
  const dlpValue = Number(dlpText);
  if (!Number.isFinite(price) || !Number.isFinite(dlpValue) || dlpValue <= 0) {
    return false;
  }

  return price < dlpValue;
}

export function belowDlpDisplayLabel(dlp: string): string {
  const formatted = formatCatalogMoneyForDisplay(dlp);
  return formatted ? `Below DLP (${formatted})` : "Below DLP";
}