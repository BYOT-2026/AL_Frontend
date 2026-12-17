import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import type { QuotationServiceItemFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationServiceItem } from "@/features/quotation/model/quotation.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";

export function quotationServiceItemsToFormRows(
  items: readonly QuotationServiceItem[]
): QuotationServiceItemFormValues[] {
  return items.map((item) => ({
    clientKey: crypto.randomUUID(),
    serverServiceItemId: item.id,
    catalogItemKey: item.item_id
      ? toCatalogItemKey("item", item.item_id)
      : item.temp_item_id
        ? toCatalogItemKey("temp", item.temp_item_id)
        : "",
    qty: formatInventoryQtyForDisplay(item.qty),
  }));
}

export function quotationServiceItemCatalogKeys(
  serviceItems: readonly QuotationServiceItemFormValues[]
): string[] {
  return serviceItems
    .map((row) => row.catalogItemKey.trim())
    .filter((key) => key !== "");
}

export function updateQuotationServiceItemQty(
  serviceItems: readonly QuotationServiceItemFormValues[],
  clientKey: string,
  qty: string
): QuotationServiceItemFormValues[] {
  return serviceItems.map((row) =>
    row.clientKey === clientKey ? { ...row, qty } : row
  );
}

export function removeQuotationServiceItem(
  serviceItems: readonly QuotationServiceItemFormValues[],
  clientKey: string
): QuotationServiceItemFormValues[] {
  return serviceItems.filter((row) => row.clientKey !== clientKey);
}

export function toggleQuotationServiceItemCatalogKey(
  serviceItems: readonly QuotationServiceItemFormValues[],
  catalogKey: string
): QuotationServiceItemFormValues[] {
  const key = catalogKey.trim();
  if (!key) return [...serviceItems];
  const exists = serviceItems.some((row) => row.catalogItemKey.trim() === key);
  if (exists) {
    return serviceItems.filter((row) => row.catalogItemKey.trim() !== key);
  }
  return [
    ...serviceItems,
    {
      clientKey: crypto.randomUUID(),
      catalogItemKey: key,
      qty: "1",
    },
  ];
}

export function applyQuotationServiceItemCatalogKeys(
  previous: readonly QuotationServiceItemFormValues[],
  keys: readonly string[]
): QuotationServiceItemFormValues[] {
  const byKey = new Map(
    previous
      .filter((row) => row.catalogItemKey.trim())
      .map((row) => [row.catalogItemKey.trim(), row])
  );
  return keys.map((key) => {
    const existing = byKey.get(key);
    if (existing) return existing;
    return {
      clientKey: crypto.randomUUID(),
      catalogItemKey: key,
      qty: "1",
    };
  });
}