import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import type {
  InventoryFacility,
  InventoryItem,
} from "@/features/inventory/model/inventory.types";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";

type QuotationStock = {
  facilities: readonly InventoryFacility[];
  total: string;
  uom: string | null;
};

export type QuotationStockByItemId = ReadonlyMap<string, QuotationStock>;

export type QuotationCatalogHints = {
  dlpByItemId: ReadonlyMap<string, string>;
  gstRateByItemId: ReadonlyMap<string, string>;
  stockTotalByItemId: ReadonlyMap<string, string>;
  /** Per-item on-hand from inventory API (facility rows + total). */
  stockByItemId: QuotationStockByItemId;
};

export function buildQuotationCatalogHints(
  items: readonly Item[],
  inventoryRows: readonly InventoryItem[]
): QuotationCatalogHints {
  const dlpByItemId = new Map<string, string>();
  const gstRateByItemId = new Map<string, string>();
  for (const item of items) {
    const itemId = item.id.trim().toLowerCase();
    const dlp = item.dlp?.trim();
    if (dlp) {
      dlpByItemId.set(itemId, formatCatalogMoneyForDisplay(dlp));
    }
    const gstRate = item.gstRate?.trim();
    if (gstRate) {
      gstRateByItemId.set(itemId, gstRate);
    }
  }

  const stockTotalByItemId = new Map<string, string>();
  const stockByItemId = new Map<string, QuotationStock>();
  for (const row of inventoryRows) {
    const itemId = row.itemId.trim().toLowerCase();
    stockTotalByItemId.set(itemId, formatInventoryQtyForDisplay(row.total));
    stockByItemId.set(itemId, {
      facilities: row.facilities,
      total: row.total,
      uom: row.uom,
    });
  }

  return { dlpByItemId, gstRateByItemId, stockTotalByItemId, stockByItemId };
}

export function quotationGstRateForCatalogKey(
  catalogKey: string,
  hints: QuotationCatalogHints
): string | undefined {
  return quotationResolvedGstRateForCatalogKey(catalogKey, hints);
}

export function quotationResolvedGstRateForCatalogKey(
  catalogKey: string,
  hints: QuotationCatalogHints,
  tempItems: readonly TempItem[] = []
): string | undefined {
  const parsed = parseCatalogItemKey(catalogKey);
  if (!parsed) return undefined;
  if (parsed.kind === "item") {
    return hints.gstRateByItemId.get(parsed.id);
  }
  const gstRate = tempItems
    .find((row) => row.id === parsed.id)
    ?.gstRate?.trim();
  return gstRate || undefined;
}

export function quotationLineAmountForDisplay(
  qty: string,
  unitPrice: string,
  serverLineTotal?: string,
  serviceLine = false
): string {
  const server = serverLineTotal?.trim();
  if (server) {
    return formatCatalogMoneyForDisplay(server);
  }
  const price = unitPrice.trim();
  if (!price || !/^-?\d+(\.\d+)?$/.test(price)) return "—";
  if (serviceLine) {
    return formatCatalogMoneyForDisplay(price);
  }
  if (!isPositiveInventoryQty(qty.trim())) return "—";
  const amount = Number(qty.trim()) * Number(price);
  if (!Number.isFinite(amount)) return "—";
  return formatCatalogMoneyForDisplay(amount.toFixed(2));
}

export function quotationStockOnHandForCatalogKey(
  catalogKey: string,
  hints: QuotationCatalogHints
): string | undefined {
  const parsed = parseCatalogItemKey(catalogKey);
  if (!parsed || parsed.kind !== "item") return undefined;
  return hints.stockTotalByItemId.get(parsed.id);
}

export function quotationStockBreakdownForCatalogKey(
  catalogKey: string,
  hints: QuotationCatalogHints
):
  | {
      facilities: readonly InventoryFacility[];
      total: string;
      uom: string | null;
    }
  | undefined {
  const parsed = parseCatalogItemKey(catalogKey);
  if (!parsed || parsed.kind !== "item") return undefined;
  return hints.stockByItemId.get(parsed.id);
}

export function formatQuotationStockQtyWithUom(
  qty: string,
  uom: string | null | undefined
): string {
  const displayQty = formatInventoryQtyForDisplay(qty);
  const unit = uom?.trim();
  if (!unit || displayQty === "—") return displayQty;
  return `${displayQty} ${unit.toUpperCase()}`;
}

export function quotationDefaultUnitPriceForCatalogKey(
  catalogKey: string,
  hints: QuotationCatalogHints
): string | undefined {
  const parsed = parseCatalogItemKey(catalogKey);
  if (!parsed || parsed.kind !== "item") return undefined;
  return hints.dlpByItemId.get(parsed.id);
}
