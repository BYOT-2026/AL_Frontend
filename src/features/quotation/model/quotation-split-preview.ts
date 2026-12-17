import type { QuotationFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import { resolveQuotationCatalogMaintainStock } from "@/features/quotation/lib/quotation-item-combobox";
import type { QuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";
import { quotationUiRowIsServiceLine } from "@/features/quotation/model/quotation-ui-rows";

export type QuotationSplitPreviewLine = {
  lineClientKey: string;
  itemLabel: string;
  splitQty: string;
  uom: string | null;
};

export type QuotationSplitPreviewGroup = {
  splitKey: string;
  lines: QuotationSplitPreviewLine[];
};

export type QuotationCombinedPreviewLine = {
  itemLabel: string;
  qty: string;
  uom: string | null;
};

export type QuotationSplitPreviewTableLine = {
  rowId: string;
  itemLabel: string;
  descriptionDisplay: string;
  imageUrl: string | null;
  qtyDisplay: string;
  uomDisplay: string;
  priceDisplay: string;
  amountDisplay: string;
  gstRateDisplay?: string;
  gstValueDisplay?: string;
  remarksDisplay: string;
};

export type QuotationSplitPreviewTableGroup = {
  splitKey: string;
  lines: QuotationSplitPreviewTableLine[];
};

export type QuotationSplitwisePreviewTableLine = QuotationSplitPreviewTableLine & {
  areaDisplay: string;
};

/** One row per split line; `areaDisplay` is the split / area name. */
export function flattenQuotationSplitPreviewGroups(
  bySplit: readonly QuotationSplitPreviewTableGroup[]
): QuotationSplitwisePreviewTableLine[] {
  const flat: QuotationSplitwisePreviewTableLine[] = [];
  for (const group of bySplit) {
    for (const line of group.lines) {
      flat.push({
        ...line,
        areaDisplay: group.splitKey,
        rowId: `${group.splitKey}\0${line.rowId}`,
      });
    }
  }
  return flat;
}

export function buildQuotationSplitPreviewTablesFromUiRows(
  rows: readonly QuotationUiRow[],
  options: {
    catalogGroups?: readonly ItemComboboxGroup[];
    resolveItemLabel: (catalogItemKey: string) => string;
    resolveUom: (catalogItemKey: string) => string | null;
    resolveAmount: (row: QuotationUiRow, qty: string) => string;
    formatPrice: (unitPrice: string) => string;
    resolveGstBreakdown?: (
      row: QuotationUiRow,
      qty: string
    ) => { gstRate: string; gstValue: string } | null;
    resolveItemDescription?: (catalogItemKey: string) => string;
    resolveItemImageUrl?: (catalogItemKey: string) => string | null;
  }
): {
  combined: QuotationSplitPreviewTableLine[];
  bySplit: QuotationSplitPreviewTableGroup[];
} {
  const toTableLine = (
    row: QuotationUiRow,
    qty: string
  ): QuotationSplitPreviewTableLine => {
    const catalogKey = row.catalogItemKey.trim();
    const serviceLine =
      options.catalogGroups && catalogKey
        ? !resolveQuotationCatalogMaintainStock(
            catalogKey,
            options.catalogGroups
          )
        : quotationUiRowIsServiceLine(row);
    const qtyDisplay = serviceLine ? "—" : qty.trim() || "—";
    const uom = options.resolveUom(catalogKey);
    const uomDisplay = serviceLine ? "—" : uom?.trim() ? uom : "—";
    const priceText = options.formatPrice(row.unitPrice);
    const priceDisplay = priceText.trim() ? priceText : "—";
    const amount = options.resolveAmount(row, serviceLine ? "1" : qty);
    const gst = options.resolveGstBreakdown?.(row, serviceLine ? "1" : qty);
    const descriptionDisplay = catalogKey
      ? (options.resolveItemDescription?.(catalogKey)?.trim() ?? "")
      : "";
    const imageUrl = catalogKey
      ? (options.resolveItemImageUrl?.(catalogKey) ?? null)
      : null;
    return {
      rowId: row.id,
      itemLabel: catalogKey
        ? options.resolveItemLabel(catalogKey)
        : "Unselected item",
      descriptionDisplay,
      imageUrl,
      qtyDisplay,
      uomDisplay,
      priceDisplay,
      amountDisplay: amount.trim() ? amount : "—",
      gstRateDisplay: gst?.gstRate,
      gstValueDisplay: gst?.gstValue,
      remarksDisplay: row.remarks.trim() ? row.remarks : "—",
    };
  };

  const combined: QuotationSplitPreviewTableLine[] = [];
  const splitMap = new Map<string, QuotationSplitPreviewTableLine[]>();

  for (const row of rows) {
    if (!row.catalogItemKey.trim()) continue;
    if (row.isSplitChild) {
      const splitKey = row.splitName.trim();
      if (!splitKey) continue;
      const bucket = splitMap.get(splitKey) ?? [];
      bucket.push(toTableLine(row, row.splitQty));
      splitMap.set(splitKey, bucket);
      continue;
    }
    combined.push(toTableLine(row, row.qty));
  }

  const bySplit = [...splitMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: "base" }))
    .map(([splitKey, lines]) => ({ splitKey, lines }));

  return { combined, bySplit };
}

export function buildQuotationSplitPreviews(
  values: QuotationFormValues,
  resolveItemLabel: (catalogItemKey: string) => string,
  resolveUom: (catalogItemKey: string) => string | null
): {
  combined: QuotationCombinedPreviewLine[];
  bySplit: QuotationSplitPreviewGroup[];
} {
  const combined: QuotationCombinedPreviewLine[] = [];
  for (const line of values.lines) {
    const key = line.catalogItemKey?.trim() ?? "";
    if (!key) continue;
    combined.push({
      itemLabel: resolveItemLabel(key),
      qty: line.qty.trim() || "0",
      uom: resolveUom(key),
    });
  }

  if (!values.enableSplit) {
    return { combined, bySplit: [] };
  }

  const groupMap = new Map<string, QuotationSplitPreviewLine[]>();
  for (const line of values.lines) {
    const catalogKey = line.catalogItemKey?.trim() ?? "";
    if (!catalogKey) continue;
    const itemLabel = resolveItemLabel(catalogKey);
    const uom = resolveUom(catalogKey);
    for (const split of line.splits) {
      const splitKey = split.splitKey.trim();
      const splitQty = split.splitQty.trim();
      if (!splitKey || !splitQty) continue;
      const bucket = groupMap.get(splitKey) ?? [];
      bucket.push({
        lineClientKey: line.clientKey,
        itemLabel,
        splitQty,
        uom,
      });
      groupMap.set(splitKey, bucket);
    }
  }

  const bySplit = [...groupMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: "base" }))
    .map(([splitKey, lines]) => ({ splitKey, lines }));

  return { combined, bySplit };
}