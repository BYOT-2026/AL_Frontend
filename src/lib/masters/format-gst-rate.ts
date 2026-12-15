import {
  catalogMoneyToWire,
  formatCatalogMoneyForDisplay,
} from "@/lib/masters/format-catalog-money";

/** @see formatCatalogMoneyForDisplay */
export const formatGstRateForDisplay = formatCatalogMoneyForDisplay;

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