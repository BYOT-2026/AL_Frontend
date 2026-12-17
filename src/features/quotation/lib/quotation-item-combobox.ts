import type {
  ItemComboboxGroup,
  ItemComboboxOption,
} from "@/components/erp/item-combobox";
import type { SearchableOption } from "@/components/ui/searchable-select";
import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { resolveCatalogSkuImageUrl } from "@/lib/masters/catalog-sku-image-url";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";
import {
  catalogItemKeysEqual,
  parseCatalogItemKey,
  toCatalogItemKey,
} from "@/features/quotation/model/catalog-item-key";
import {
  isActiveLeadOrMock,
  parseMasterActiveDisabledStatus,
} from "@/lib/masters/master-record-status";
import { resolveIsStockItemFromApi } from "@/lib/masters/catalog-sku-form-mappers";

function isCatalogAccessoryItemType(itemType: string | null | undefined): boolean {
  return itemType?.trim().toLowerCase() === "accessory";
}

/** Primary line picker: products and mocks, not accessory SKUs (those are tagged on service lines). */
function isQuotationPrimaryLineCatalogItem(item: Item | TempItem): boolean {
  return !isCatalogAccessoryItemType(item.itemType);
}

function stockItemToOption(item: Item): ItemComboboxOption {
  return {
    id: toCatalogItemKey("item", item.id),
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup: item.itemType?.trim() || undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock: resolveIsStockItemFromApi({
      isStockItem: item.isStockItem,
      typeOfSupply: item.typeOfSupply,
    }),
  };
}

function tempItemToOption(item: TempItem): ItemComboboxOption {
  const maintainStock = resolveIsStockItemFromApi({
    isStockItem: item.isStockItem,
    typeOfSupply: item.typeOfSupply,
  });
  return {
    id: toCatalogItemKey("temp", item.id),
    itemName: item.skuName,
    itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
    brand: item.brand?.trim() ? item.brand : undefined,
    itemGroup: item.itemType?.trim() || undefined,
    uom: item.uom?.trim() ? item.uom : undefined,
    maintainStock,
  };
}

export function quotationItemComboboxGroups(
  items: readonly Item[],
  tempItems: readonly TempItem[]
): ItemComboboxGroup[] {
  const stock = items
    .filter(
      (item) =>
        parseMasterActiveDisabledStatus(item.status) !== "disabled" &&
        isQuotationPrimaryLineCatalogItem(item)
    )
    .map(stockItemToOption);

  const mocks = tempItems
    .filter(
      (item) =>
        isActiveLeadOrMock(item.status) &&
        isQuotationPrimaryLineCatalogItem(item)
    )
    .map(tempItemToOption);

  const groups: ItemComboboxGroup[] = [];
  if (stock.length > 0) groups.push({ label: "Items", items: stock });
  if (mocks.length > 0) groups.push({ label: "Mocks", items: mocks });
  return groups;
}

export function findQuotationCatalogComboboxOption(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): ItemComboboxOption | null {
  const key = catalogKey.trim();
  if (!key) return null;
  for (const group of groups) {
    const match = group.items.find((item) => catalogItemKeysEqual(item.id, key));
    if (match) return match;
  }
  return null;
}

export function catalogItemKeyFromQuotationLineItem(
  item: Pick<
    QuotationItemModel,
    "itemId" | "tempItemId" | "skuCode" | "itemName"
  >,
  groups: readonly ItemComboboxGroup[] = []
): string {
  if (item.itemId?.trim()) {
    return toCatalogItemKey("item", item.itemId);
  }
  if (item.tempItemId?.trim()) {
    return toCatalogItemKey("temp", item.tempItemId);
  }
  const sku = item.skuCode?.trim();
  if (sku) {
    for (const group of groups) {
      const match = group.items.find(
        (option) => option.itemCode?.trim() === sku
      );
      if (match) return match.id;
    }
  }
  const name = item.itemName?.trim();
  if (name) {
    for (const group of groups) {
      const match = group.items.find(
        (option) => option.itemName.trim() === name
      );
      if (match) return match.id;
    }
  }
  return "";
}

const QUOTATION_ON_DOCUMENT_GROUP_LABEL = "On this quotation";

/** Keep line items selectable when they are not in the primary picker (e.g. accessory SKUs). */
export function mergeQuotationLineItemsIntoComboboxGroups(
  groups: readonly ItemComboboxGroup[],
  lineItems: readonly QuotationItemModel[]
): ItemComboboxGroup[] {
  const extras: ItemComboboxOption[] = [];

  for (const item of lineItems) {
    const key = catalogItemKeyFromQuotationLineItem(item, groups);
    if (!key || findQuotationCatalogComboboxOption(key, groups)) continue;

    const name =
      item.itemName?.trim() || item.skuCode?.trim() || "Item on quotation";
    extras.push({
      id: key,
      itemName: name,
      itemCode: item.skuCode?.trim() ? item.skuCode : undefined,
      brand: item.brand?.trim() ? item.brand : undefined,
      itemGroup: item.itemType?.trim() || undefined,
      uom: item.uom?.trim() ? item.uom : undefined,
      maintainStock: resolveIsStockItemFromApi({
        isStockItem: null,
        typeOfSupply: item.typeOfSupply,
      }),
    });
  }

  if (extras.length === 0) {
    return groups.length > 0 ? [...groups] : [];
  }

  return [
    ...groups,
    {
      label: QUOTATION_ON_DOCUMENT_GROUP_LABEL,
      items: sortItemComboboxOptions(extras),
    },
  ];
}

export function resolveQuotationCatalogItemLabel(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): string {
  return findQuotationCatalogComboboxOption(catalogKey, groups)?.itemName ?? "";
}

export function resolveQuotationCatalogMaintainStock(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): boolean {
  const match = findQuotationCatalogComboboxOption(catalogKey, groups);
  if (match) return match.maintainStock !== false;
  return true;
}

function sortItemComboboxOptions(
  rows: ItemComboboxOption[]
): ItemComboboxOption[] {
  return [...rows].sort((a, b) => a.itemName.localeCompare(b.itemName));
}

function quotationAccessoryItemOptions(
  items: readonly Item[]
): ItemComboboxOption[] {
  return sortItemComboboxOptions(
    items
      .filter(
        (item) =>
          parseMasterActiveDisabledStatus(item.status) !== "disabled" &&
          item.isStockItem !== false &&
          isCatalogAccessoryItemType(item.itemType)
      )
      .map(stockItemToOption)
  );
}

function quotationAccessoryMockOptions(
  tempItems: readonly TempItem[]
): ItemComboboxOption[] {
  return sortItemComboboxOptions(
    tempItems
      .filter(
        (item) =>
          isActiveLeadOrMock(item.status) &&
          item.isStockItem !== false &&
          isCatalogAccessoryItemType(item.itemType)
      )
      .map(tempItemToOption)
  );
}

/** Accessory catalog for service-line tagging, grouped like the line item picker. */
export function quotationAccessorySelectGroups(
  items: readonly Item[],
  tempItems: readonly TempItem[] = []
): ItemComboboxGroup[] {
  const groups: ItemComboboxGroup[] = [];
  const itemOptions = quotationAccessoryItemOptions(items);
  const mockOptions = quotationAccessoryMockOptions(tempItems);
  if (itemOptions.length > 0) {
    groups.push({ label: "Items", items: itemOptions });
  }
  if (mockOptions.length > 0) {
    groups.push({ label: "Mocks", items: mockOptions });
  }
  return groups;
}

/** Flat list (labels, tests); prefer {@link quotationAccessorySelectGroups} in UI. */
export function quotationAccessorySelectOptions(
  items: readonly Item[],
  tempItems: readonly TempItem[] = []
): SearchableOption[] {
  return quotationAccessorySelectGroups(items, tempItems).flatMap((group) =>
    group.items.map((item) => ({
      value: item.id,
      label: item.itemName,
    }))
  );
}

export function resolveQuotationCatalogItemUom(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): string | null {
  return findQuotationCatalogComboboxOption(catalogKey, groups)?.uom ?? null;
}

function findQuotationCatalogSkuMedia(
  catalogKey: string,
  items: readonly Item[],
  tempItems: readonly TempItem[]
): { description: string | null; imageUrl: string | null } | null {
  const parsed = parseCatalogItemKey(catalogKey);
  if (!parsed) return null;
  if (parsed.kind === "item") {
    const item = items.find((row) =>
      catalogItemKeysEqual(toCatalogItemKey("item", row.id), catalogKey)
    );
    if (!item) return null;
    return { description: item.description, imageUrl: item.imageUrl };
  }
  const temp = tempItems.find((row) =>
    catalogItemKeysEqual(toCatalogItemKey("temp", row.id), catalogKey)
  );
  if (!temp) return null;
  return { description: temp.description, imageUrl: temp.imageUrl };
}

export function resolveQuotationCatalogItemDescription(
  catalogKey: string,
  items: readonly Item[],
  tempItems: readonly TempItem[]
): string {
  return (
    findQuotationCatalogSkuMedia(catalogKey, items, tempItems)?.description?.trim() ??
    ""
  );
}

export function resolveQuotationCatalogItemImageUrl(
  catalogKey: string,
  items: readonly Item[],
  tempItems: readonly TempItem[]
): string | null {
  const raw =
    findQuotationCatalogSkuMedia(catalogKey, items, tempItems)?.imageUrl ?? null;
  return resolveCatalogSkuImageUrl(raw);
}