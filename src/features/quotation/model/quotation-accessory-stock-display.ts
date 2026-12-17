import type { InventoryFacility } from "@/features/inventory/model/inventory.types";
import type { QuotationServiceItemFormValues } from "@/features/quotation/model/quotation-form.schema";
import {
  formatQuotationStockQtyWithUom,
  quotationStockBreakdownForCatalogKey,
  type QuotationCatalogHints,
} from "@/features/quotation/model/quotation-catalog-hints";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { sumInventoryQtyStrings } from "@/lib/inventory/inventory-qty-math";

export type QuotationAccessoryStockSection = {
  catalogItemKey: string;
  label: string;
  facilities: readonly InventoryFacility[];
  totalRaw: string;
  totalDisplay: string;
  uom: string | null;
};

export function quotationAccessoryStockSections(
  serviceItems: readonly QuotationServiceItemFormValues[],
  hints: QuotationCatalogHints,
  labelForCatalogKey: (catalogKey: string) => string
): QuotationAccessoryStockSection[] {
  const sections: QuotationAccessoryStockSection[] = [];
  const seen = new Set<string>();

  for (const row of serviceItems) {
    const catalogItemKey = row.catalogItemKey.trim();
    if (!catalogItemKey || seen.has(catalogItemKey)) continue;
    seen.add(catalogItemKey);

    const breakdown = quotationStockBreakdownForCatalogKey(catalogItemKey, hints);
    const totalRaw = breakdown?.total ?? "0";
    sections.push({
      catalogItemKey,
      label: labelForCatalogKey(catalogItemKey),
      facilities: breakdown?.facilities ?? [],
      totalRaw,
      totalDisplay: formatInventoryQtyForDisplay(totalRaw),
      uom: breakdown?.uom ?? null,
    });
  }

  return sections;
}

/** Pill total: sum of each tagged accessory’s total available (popover shows per-item detail). */
export function quotationAccessoryAvailablePillDisplay(
  sections: readonly QuotationAccessoryStockSection[]
): string {
  if (sections.length === 0) return "—";
  const total = sumInventoryQtyStrings(sections.map((section) => section.totalRaw));
  if (total === null) return "—";
  return formatInventoryQtyForDisplay(total);
}

export function formatAccessorySectionTotal(
  section: QuotationAccessoryStockSection
): string {
  return formatQuotationStockQtyWithUom(section.totalRaw, section.uom);
}