import {
  catalogMoneyToWire,
  formatCatalogMoneyForDisplay,
} from "@/lib/masters/format-catalog-money";

/** @see formatCatalogMoneyForDisplay */
export const formatGstRateForDisplay = formatCatalogMoneyForDisplay;

/** Dropdown labels only — form state and API values stay plain digits. */
export function formatGstRateSelectLabel(
  value: string | null | undefined
): string {
  const digits = formatGstRateForDisplay(value ?? "");
  if (digits === "") return "";
  return `${digits}%`;
}

/** @see catalogMoneyToWire */
export const gstRateToWire = catalogMoneyToWire;

/** Ascending numeric order for GST rate dropdowns (not lexicographic). */
export function compareGstRatesForDisplaySort(a: string, b: string): number {
  const na = Number.parseFloat(a);
  const nb = Number.parseFloat(b);
  if (Number.isFinite(na) && Number.isFinite(nb)) {
    if (na !== nb) return na - nb;
    return a.localeCompare(b, undefined, { sensitivity: "base" });
  }
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}