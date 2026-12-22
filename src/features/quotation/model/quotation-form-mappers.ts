import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import {
  quotationHeaderToPartyPatchWire,
  quotationHeaderToReferenceWire,
} from "@/features/quotation/model/quotation-header-mappers";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import type { QuotationSplit } from "@/features/quotation/model/quotation.types";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import {
  createEmptyQuotationLine,
  type QuotationFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import {
  catalogItemKeyFromQuotationLineItem,
  resolveQuotationCatalogMaintainStock,
} from "@/features/quotation/lib/quotation-item-combobox";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import { sumStockOnHand } from "@/features/quotation/model/quotation-stock-display";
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

type QuotationItemWire = components["schemas"]["QuotationItemCreateRequest"];
type QuotationItemEditWire = components["schemas"]["QuotationItemEditRequest"];

/** OpenAPI requires qty; service catalog lines do not collect quantity in the UI. */
const QUOTATION_SERVICE_LINE_QTY_WIRE = "1";

function quotationLineQtyWire(
  line: QuotationFormValues["lines"][number]
): string | null {
  if (line.maintainStock === false) {
    return QUOTATION_SERVICE_LINE_QTY_WIRE;
  }
  const qty = line.qty.trim();
  return isPositiveInventoryQty(qty) ? qty : null;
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

  const qtyWire = quotationLineQtyWire(line);
  if (!qtyWire) return null;

  if (line.maintainStock === false) {
    return {
      item_id: parsed.kind === "item" ? parsed.id : null,
      temp_item_id: parsed.kind === "temp" ? parsed.id : null,
      qty: qtyWire,
      unit_price: unitPriceWire,
      remarks: line.remarks?.trim() || null,
    };
  }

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
    qty: qtyWire,
    unit_price: unitPriceWire,
    remarks: line.remarks?.trim() || null,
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
  values: QuotationFormValues,
  options?: { header?: QuotationHeaderFormValues | null }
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
    });
  }

  return {
    terms_and_conditions: values.termsAndConditions?.trim() || null,
    reason: values.reason?.trim() || null,
    ...(options?.header
      ? quotationHeaderToPartyPatchWire(options.header)
      : {}),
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

function maintainStockForDetailItem(
  item: QuotationDetailModel["items"][number],
  catalogGroups: readonly ItemComboboxGroup[]
): boolean {
  const catalogItemKey = catalogItemKeyFromQuotationLineItem(
    item,
    catalogGroups
  );
  if (catalogItemKey) {
    return resolveQuotationCatalogMaintainStock(catalogItemKey, catalogGroups);
  }
  if (item.itemType?.trim().toLowerCase() === "service") {
    return false;
  }
  return item.typeOfSupply?.trim().toLowerCase() !== "service";
}

export function quotationItemToFormLine(
  item: QuotationDetailModel["items"][number],
  splits: readonly QuotationSplit[] = [],
  catalogGroups: readonly ItemComboboxGroup[] = []
): QuotationFormValues["lines"][number] {
  const catalogItemKey = catalogItemKeyFromQuotationLineItem(
    item,
    catalogGroups
  );
  const maintainStock = maintainStockForDetailItem(item, catalogGroups);

  return {
    clientKey: crypto.randomUUID(),
    serverLineId: item.id,
    catalogItemKey,
    qty: maintainStock ? formatInventoryQtyForDisplay(item.qty) : "",
    unitPrice: item.unitPrice
      ? formatCatalogMoneyForDisplay(item.unitPrice)
      : "",
    uom: item.uom ?? undefined,
    stockOnHand: sumStockOnHand(item.stock),
    lineTotal: item.lineTotal
      ? formatCatalogMoneyForDisplay(item.lineTotal)
      : "",
    remarks: item.remarks?.trim() ?? "",
    maintainStock,
    splits: splitsToFormLines(splits),
  };
}

export async function quotationDetailToFormValues(
  detail: QuotationDetailModel,
  loadSplits: (quotationItemId: string) => Promise<QuotationSplit[]>,
  catalogGroups: readonly ItemComboboxGroup[] = []
): Promise<QuotationFormValues> {
  const lines = await Promise.all(
    detail.items.map(async (item) => {
      const splits =
        item.id ? await loadSplits(item.id).catch(() => []) : [];
      return quotationItemToFormLine(item, splits, catalogGroups);
    })
  );

  const enableSplit = lines.some((line) => line.splits.length > 0);

  return {
    enableSplit,
    termsAndConditions: detail.termsAndConditions ?? "",
    reason: detail.reason ?? "",
    lines: lines.length > 0 ? lines : [createEmptyQuotationLine()],
  };
}