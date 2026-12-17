import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import {
  quotationHeaderToReferenceWire,
  type QuotationReferenceWire,
} from "@/features/quotation/model/quotation-header-mappers";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import type { QuotationSplit } from "@/features/quotation/model/quotation.types";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import {
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  type QuotationFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import { catalogItemKeyFromQuotationLineItem } from "@/features/quotation/lib/quotation-item-combobox";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import { quotationServiceItemsToFormRows } from "@/features/quotation/model/quotation-service-items";
import { sumStockOnHand } from "@/features/quotation/model/quotation-stock-display";
import type { QuotationServiceItem } from "@/features/quotation/model/quotation.types";
import {
  catalogMoneyToWire,
  formatCatalogMoneyForDisplay,
} from "@/lib/masters/format-catalog-money";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import type { components } from "@/lib/api-types";

export type QuotationCreateRequest =
  components["schemas"]["QuotationCreateRequest"];
export type QuotationPatchRequest =
  components["schemas"]["QuotationPatchRequest"];

export type QuotationPatchRequestBody = QuotationPatchRequest;

type QuotationServiceItemWire =
  components["schemas"]["ServiceItemCreateRequest"];
type QuotationServiceItemEditWire =
  components["schemas"]["ServiceItemEditRequest"];
type QuotationItemWire = components["schemas"]["QuotationItemCreateRequest"];
type QuotationItemEditWire = components["schemas"]["QuotationItemEditRequest"];

function mapServiceItemsToWire(
  serviceItems: QuotationFormValues["lines"][number]["serviceItems"]
): QuotationServiceItemWire[] {
  const rows: QuotationServiceItemWire[] = [];
  for (const row of serviceItems ?? []) {
    const parsed = parseCatalogItemKey(row.catalogItemKey);
    if (!parsed) continue;
    rows.push({
      item_id: parsed.kind === "item" ? parsed.id : null,
      temp_item_id: parsed.kind === "temp" ? parsed.id : null,
      qty: row.qty.trim() || "1",
    });
  }
  return rows;
}

function mapServiceItemsToEditWire(
  serviceItems: QuotationFormValues["lines"][number]["serviceItems"]
): QuotationServiceItemEditWire[] {
  return (serviceItems ?? [])
    .map((row) => {
      const parsed = parseCatalogItemKey(row.catalogItemKey);
      if (!parsed) return null;
      const wire: QuotationServiceItemEditWire = {
        item_id: parsed.kind === "item" ? parsed.id : null,
        temp_item_id: parsed.kind === "temp" ? parsed.id : null,
        qty: row.qty.trim() || "1",
      };
      if (row.serverServiceItemId) {
        wire.id = row.serverServiceItemId;
      }
      return wire;
    })
    .filter((row): row is QuotationServiceItemEditWire => row != null);
}

function lineToWireItem(
  line: QuotationFormValues["lines"][number],
  enableSplit: boolean
): QuotationItemWire | null {
  const parsed = parseCatalogItemKey(line.catalogItemKey ?? "");
  if (!parsed) return null;

  const unitPriceWire =
    catalogMoneyToWire(line.unitPrice.trim()) ??
    (line.unitPrice.trim() === "" ? null : line.unitPrice.trim());

  if (line.maintainStock === false) {
    const service_items = mapServiceItemsToWire(line.serviceItems);
    if (service_items.length === 0) return null;
    return {
      item_id: parsed.kind === "item" ? parsed.id : null,
      temp_item_id: parsed.kind === "temp" ? parsed.id : null,
      qty: line.qty.trim() || "1",
      unit_price: unitPriceWire,
      service_items,
    };
  }

  if (!isPositiveInventoryQty(line.qty.trim())) return null;

  const splits =
    enableSplit
      ? line.splits
          .filter(
            (split) =>
              split.splitKey.trim() !== "" &&
              isPositiveInventoryQty(split.splitQty.trim())
          )
          .map((split) => ({
            split_key: split.splitKey.trim(),
            split_value: split.splitQty.trim(),
          }))
      : [];

  return {
    item_id: parsed.kind === "item" ? parsed.id : null,
    temp_item_id: parsed.kind === "temp" ? parsed.id : null,
    qty: line.qty.trim(),
    unit_price: unitPriceWire,
    ...(enableSplit && splits.length > 0 ? { splits } : {}),
  };
}

export function quotationFormToCreateRequest(
  values: QuotationFormValues,
  options?: {
    enquiryId?: string | null;
    header?: QuotationHeaderFormValues | null;
  }
): QuotationCreateRequest {
  const items = values.lines
    .map((line) => lineToWireItem(line, values.enableSplit))
    .filter((item): item is QuotationItemWire => item != null);

  const reference =
    options?.header != null
      ? quotationHeaderToReferenceWire(options.header)
      : null;

  return {
    enquiry_id: options?.enquiryId ?? null,
    status: "draft",
    terms_and_conditions: values.termsAndConditions?.trim() || null,
    reason: values.reason?.trim() || null,
    ...(reference ? { reference } : {}),
    items,
  };
}

export function quotationFormToPatchRequest(
  values: QuotationFormValues
): QuotationPatchRequestBody {
  const items: QuotationItemEditWire[] = [];
  for (const line of values.lines) {
    const base = lineToWireItem(line, values.enableSplit);
    if (!base) continue;
    items.push({
      ...base,
      id: line.serverLineId ?? null,
      splits:
        line.maintainStock === false
          ? null
          : values.enableSplit
            ? line.splits
                .filter(
                  (split) =>
                    split.splitKey.trim() !== "" &&
                    isPositiveInventoryQty(split.splitQty.trim())
                )
                .map((split) => ({
                  id: split.serverSplitId ?? null,
                  split_key: split.splitKey.trim(),
                  split_value: split.splitQty.trim(),
                }))
            : [],
      service_items:
        line.maintainStock === false
          ? mapServiceItemsToEditWire(line.serviceItems)
          : null,
    });
  }

  return {
    terms_and_conditions: values.termsAndConditions?.trim() || null,
    reason: values.reason?.trim() || null,
    items,
  };
}

export function splitsToFormLines(
  splits: readonly QuotationSplit[]
): QuotationFormValues["lines"][number]["splits"] {
  return splits.map((split) => ({
    clientKey: crypto.randomUUID(),
    serverSplitId: split.id,
    splitKey: split.split_key,
    splitQty: formatInventoryQtyForDisplay(split.split_value),
  }));
}

export function quotationItemToFormLine(
  item: QuotationDetailModel["items"][number],
  splits: readonly QuotationSplit[] = [],
  serviceItems: readonly QuotationServiceItem[] = [],
  maintainStock = true,
  catalogGroups: readonly ItemComboboxGroup[] = []
): QuotationFormValues["lines"][number] {
  const catalogItemKey = catalogItemKeyFromQuotationLineItem(
    item,
    catalogGroups
  );

  return {
    clientKey: crypto.randomUUID(),
    serverLineId: item.id,
    catalogItemKey,
    qty: formatInventoryQtyForDisplay(item.qty),
    unitPrice: item.unitPrice
      ? formatCatalogMoneyForDisplay(item.unitPrice)
      : "",
    uom: item.uom ?? undefined,
    stockOnHand: sumStockOnHand(item.stock),
    lineTotal: item.lineTotal
      ? formatCatalogMoneyForDisplay(item.lineTotal)
      : "",
    maintainStock,
    serviceItems: quotationServiceItemsToFormRows(serviceItems),
    splits: splitsToFormLines(splits),
  };
}

export function quotationDetailToFormValuesFromMaps(
  detail: QuotationDetailModel,
  splitsByItemId: ReadonlyMap<string, QuotationSplit[]>,
  serviceItemsByItemId: ReadonlyMap<string, QuotationServiceItem[]>,
  catalogGroups: readonly ItemComboboxGroup[] = []
): QuotationFormValues {
  const lines = detail.items.map((item) => {
    const splits = splitsByItemId.get(item.id) ?? [];
    const serviceItems = serviceItemsByItemId.get(item.id) ?? [];
    const maintainStock =
      serviceItems.length > 0 || item.noOfSubItems > 0 ? false : true;
    return quotationItemToFormLine(
      item,
      splits,
      serviceItems,
      maintainStock,
      catalogGroups
    );
  });

  const enableSplit = lines.some((line) => line.splits.length > 0);

  return {
    enableSplit,
    termsAndConditions: detail.termsAndConditions ?? "",
    reason: detail.reason ?? "",
    lines: lines.length > 0 ? lines : [createEmptyQuotationLine()],
  };
}

export async function quotationDetailToFormValues(
  detail: QuotationDetailModel,
  loadSplits: (quotationItemId: string) => Promise<QuotationSplit[]>,
  loadServiceItems: (
    quotationItemId: string
  ) => Promise<QuotationServiceItem[]> = async () => [],
  catalogGroups: readonly ItemComboboxGroup[] = []
): Promise<QuotationFormValues> {
  const splitsByItemId = new Map<string, QuotationSplit[]>();
  const serviceItemsByItemId = new Map<string, QuotationServiceItem[]>();

  await Promise.all(
    detail.items.map(async (item) => {
      if (!item.id) return;
      const [splits, serviceItems] = await Promise.all([
        loadSplits(item.id).catch(() => []),
        loadServiceItems(item.id).catch(() => []),
      ]);
      splitsByItemId.set(item.id, splits);
      serviceItemsByItemId.set(item.id, serviceItems);
    })
  );

  return quotationDetailToFormValuesFromMaps(
    detail,
    splitsByItemId,
    serviceItemsByItemId,
    catalogGroups
  );
}