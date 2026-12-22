/**
 * Enquiry draft wire flow (base `/api/v1/enquiry-orders`):
 * - `POST /` — create draft with header fields (`enquiry_date`, party, mobile, executives, …).
 * - `POST /{id}/items` — new manual catalog line (`matched_item_id` or `matched_temp_item_id`, `qty`).
 * - `PATCH /{id}` — header fields + batched line edits (`items[].id` = line UUID).
 *   Draft PATCH sends `is_deleted: true` only for server lines removed from the table (no longer in `lines`).
 *   Line removals happen on submit when a saved line is left out of the submit payload.
 * - `GET /{id}` — reload after POST adds before relying on line ids.
 * - `POST /{id}/submit` — final conversion; body lists every line to keep (with `id`, item, `qty`).
 */
import {
  enquiryCreateRequestSchema,
  enquiryFinalItemRequestSchema,
  enquiryItemsRequestSchema,
  enquiryUpdateRequestSchema,
  type EnquiryCreateRequest,
  type EnquiryDetail,
  enquiryItemCreateRequestSchema,
  type EnquiryItem,
  type EnquiryItemCreateRequest,
  type EnquiryItemsRequest,
  type EnquiryUpdateRequest,
} from "@/features/enquiry/model/enquiry.types";
import { OPENAPI_REFERENCE_POS_SALE_ENABLED } from "@/lib/reference/reference-input-wire";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import {
  createEmptyEnquiryLine,
  parseCatalogItemKey,
  toCatalogItemKey,
  type EnquiryFormValues,
  type EnquiryLineFormValues,
} from "@/features/enquiry/model/enquiry-form.schema";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";
import { z } from "zod";

const wireUuidSchema = z.string().uuid();

export function todayEnquiryDateWire(): string {
  return new Date().toISOString().slice(0, 10);
}

function parsePartyValue(partyValue: string): {
  customerId: string | null;
  leadId: string | null;
} {
  if (partyValue.startsWith("customer:")) {
    const id = partyValue.slice("customer:".length).trim();
    return { customerId: id || null, leadId: null };
  }
  if (partyValue.startsWith("lead:")) {
    const id = partyValue.slice("lead:".length).trim();
    return { customerId: null, leadId: id || null };
  }
  return { customerId: null, leadId: null };
}

/** OpenAPI: `backup_executive` is `uuid[]` with `minItems: 1` or `null`. */
export function enquiryBackupExecutiveWire(
  backupExecutiveIds: string[],
  salesExecutiveId: string
): string[] | null {
  const salesId = salesExecutiveId.trim();
  const unique = [
    ...new Set(
      backupExecutiveIds.map((id) => id.trim()).filter((id) => id !== "")
    ),
  ].filter((id) => id !== salesId);
  return unique.length > 0 ? unique : null;
}

/** New manual row on catalog (item or mock) — created via POST, not PATCH. */
export function enquiryLineIsNewManualItemMaster(
  line: EnquiryLineFormValues
): boolean {
  if (line.serverLineId?.trim()) return false;
  const { kind, id } = parseCatalogItemKey(line.catalogItemKey);
  const qty = line.qty.trim();
  return (kind === "item" || kind === "temp") && Boolean(id) && qty !== "";
}

export function enquiryFormToAddItemCreates(
  values: EnquiryFormValues
): EnquiryItemCreateRequest[] {
  return values.lines
    .filter(enquiryLineIsNewManualItemMaster)
    .map((line) => {
      const { kind, id } = parseCatalogItemKey(line.catalogItemKey);
      const qty = line.qty.trim();
      if (kind === "temp" && id) {
        return enquiryItemCreateRequestSchema.parse({
          matched_temp_item_id: id,
          qty,
        });
      }
      return enquiryItemCreateRequestSchema.parse({
        matched_item_id: id,
        qty,
      });
    });
}

export function enquiryFormLinesWithPostedManualIds(
  lines: EnquiryLineFormValues[],
  posted: ReadonlyArray<{ clientKey: string; serverLineId: string }>
): EnquiryLineFormValues[] {
  const byClientKey = new Map(
    posted.map((row) => [row.clientKey, row.serverLineId] as const)
  );
  return lines.map((line) => {
    const serverLineId = byClientKey.get(line.clientKey);
    if (!serverLineId) return line;
    return { ...line, serverLineId, clientKey: serverLineId };
  });
}

type EnquiryItemPatchWire = NonNullable<EnquiryUpdateRequest["items"]>[number];

function enquiryLineToPatchItem(
  line: EnquiryLineFormValues,
  existingById: ReadonlyMap<string, EnquiryItem>
): EnquiryItemPatchWire | null {
  if (enquiryLineIsNewManualItemMaster(line)) return null;

  const lineId = line.serverLineId?.trim() ?? "";
  if (!wireUuidSchema.safeParse(lineId).success) return null;

  const { kind, id } = parseCatalogItemKey(line.catalogItemKey);
  const qty = line.qty.trim();

  if (!kind || !id || qty === "") {
    return null;
  }

  const existing = existingById.get(lineId);
  if (!existing) return null;

  const matchedItemId = kind === "item" ? id : null;
  const matchedTempItemId = kind === "temp" ? id : null;
  const patch: EnquiryItemPatchWire = { id: lineId };
  let hasChange = false;

  const existingQty = (existing.qty ?? "").trim();
  if (qty !== existingQty) {
    patch.qty = qty;
    hasChange = true;
  }

  if (matchedItemId !== existing.matchedItemId) {
    patch.matched_item_id = matchedItemId;
    patch.matched_temp_item_id = matchedTempItemId;
    hasChange = true;
  } else if (matchedTempItemId !== existing.matchedTempItemId) {
    patch.matched_temp_item_id = matchedTempItemId;
    patch.matched_item_id = matchedItemId;
    hasChange = true;
  }

  return hasChange ? patch : null;
}

function enquiryServerLineIdsInForm(values: EnquiryFormValues): Set<string> {
  const ids = new Set<string>();
  for (const line of values.lines) {
    const lineId = line.serverLineId?.trim() ?? "";
    if (wireUuidSchema.safeParse(lineId).success) {
      ids.add(lineId);
    }
  }
  return ids;
}

function enquiryRemovedLinePatchItems(
  values: EnquiryFormValues,
  existingItems: EnquiryItem[]
): EnquiryItemPatchWire[] {
  const keptIds = enquiryServerLineIdsInForm(values);
  return existingItems
    .filter((item) => !item.isDeleted && !keptIds.has(item.id))
    .map((item) => ({ id: item.id, is_deleted: true }));
}

/** Maps draft lines to `EnquiryItemEditRequest` for PATCH (edits + explicit row removals). */
function enquiryFormHeaderWire(values: EnquiryFormValues) {
  const { customerId, leadId } = parsePartyValue(values.partyValue);
  const salesExecutiveId = values.salesExecutiveId.trim();
  return {
    sales_executive: salesExecutiveId || null,
    backup_executive: enquiryBackupExecutiveWire(
      values.backupExecutiveIds,
      salesExecutiveId
    ),
    lead_id: leadId,
    customer_id: customerId,
    mobile_number: values.mobile.trim() || null,
    referred_by: values.referredBy?.trim() ? values.referredBy.trim() : null,
    reason: values.reason?.trim() ? values.reason.trim() : null,
    ...(OPENAPI_REFERENCE_POS_SALE_ENABLED
      ? { is_pos_sale: values.isPosSale ?? false }
      : {}),
  };
}

export function enquiryFormToUpdateItemsWire(
  values: EnquiryFormValues,
  existingItems: EnquiryItem[] = []
): EnquiryUpdateRequest["items"] {
  const existingById = new Map(
    existingItems.filter((item) => !item.isDeleted).map((item) => [item.id, item] as const)
  );
  const removals = enquiryRemovedLinePatchItems(values, existingItems);
  const edits = values.lines
    .map((line) => enquiryLineToPatchItem(line, existingById))
    .filter((row): row is EnquiryItemPatchWire => row !== null);

  const items = [...removals, ...edits];
  return items.length > 0 ? items : undefined;
}

export function enquiryFormToCreateRequest(
  values: EnquiryFormValues
): EnquiryCreateRequest {
  return enquiryCreateRequestSchema.parse({
    enquiry_date: todayEnquiryDateWire(),
    ...enquiryFormHeaderWire(values),
  });
}

export function enquiryFormToUpdateRequest(
  values: EnquiryFormValues,
  options?: { existingItems?: EnquiryItem[] }
): EnquiryUpdateRequest {
  const items = enquiryFormToUpdateItemsWire(
    values,
    options?.existingItems ?? []
  );
  return enquiryUpdateRequestSchema.parse({
    ...enquiryFormHeaderWire(values),
    ...(items ? { items } : {}),
  });
}

function detailItemCatalogKey(item: EnquiryItem): string {
  if (item.matchedItemId != null) {
    return toCatalogItemKey("item", item.matchedItemId);
  }
  if (item.matchedTempItemId != null) {
    return toCatalogItemKey("temp", item.matchedTempItemId);
  }
  return "";
}

function detailItemQtyForMatch(item: EnquiryItem): string {
  const raw = item.qty?.trim() || item.extractedQty?.trim() || "";
  return raw ? formatInventoryQtyForFormInput(raw) : "";
}

/** After save/post, merge server line ids onto validated form lines (submit must use form catalog + qty). */
export function enquiryFormValuesWithServerLineIdsFromDetail(
  values: EnquiryFormValues,
  detail: EnquiryDetail
): EnquiryFormValues {
  const pool = detail.items.filter((item) => !item.isDeleted);

  const lines = values.lines.map((line) => {
    const existingId = line.serverLineId?.trim() ?? "";
    if (wireUuidSchema.safeParse(existingId).success) {
      return line;
    }

    const catalogKey = line.catalogItemKey?.trim() ?? "";
    const qty = line.qty.trim();
    if (catalogKey === "" || qty === "") {
      return line;
    }

    const exactIndex = pool.findIndex((item) => {
      return (
        detailItemCatalogKey(item) === catalogKey &&
        detailItemQtyForMatch(item) === qty
      );
    });
    if (exactIndex >= 0) {
      const [item] = pool.splice(exactIndex, 1);
      return { ...line, serverLineId: item.id };
    }

    const catalogIndex = pool.findIndex(
      (item) => detailItemCatalogKey(item) === catalogKey
    );
    if (catalogIndex < 0) {
      return line;
    }
    const [item] = pool.splice(catalogIndex, 1);
    return { ...line, serverLineId: item.id };
  });

  return { ...values, lines };
}

function enquiryPersistedItemQty(item: EnquiryItem): string {
  const fromQty = item.qty;
  if (fromQty != null && String(fromQty).trim() !== "") {
    return String(fromQty).trim();
  }
  const fromExtracted = item.extractedQty;
  if (fromExtracted != null && String(fromExtracted).trim() !== "") {
    return String(fromExtracted).trim();
  }
  return "";
}

/** Submit payload from persisted enquiry lines (fallback after save or GET). */
export function enquiryDetailToSubmitRequest(
  detail: EnquiryDetail
): EnquiryItemsRequest {
  const items = detail.items
    .filter((item) => !item.isDeleted)
    .map((item) => {
      const qty = enquiryPersistedItemQty(item);
      if (qty === "" || !isPositiveInventoryQty(qty)) return null;
      if (item.matchedItemId == null && item.matchedTempItemId == null) {
        return null;
      }
      if (!wireUuidSchema.safeParse(item.id).success) return null;
      return enquiryFinalItemRequestSchema.parse({
        id: item.id,
        matched_item_id: item.matchedItemId,
        matched_temp_item_id: item.matchedTempItemId,
        qty,
      });
    })
    .filter((row): row is z.infer<typeof enquiryFinalItemRequestSchema> => row !== null);

  return enquiryItemsRequestSchema.parse({ items });
}

export function resolveEnquirySubmitRequest(
  detail: EnquiryDetail,
  formValues: EnquiryFormValues
): EnquiryItemsRequest {
  const fromForm = enquiryFormToSubmitRequest(formValues);
  if (fromForm.items.length > 0) {
    return fromForm;
  }
  return enquiryDetailToSubmitRequest(detail);
}

export function enquiryFormToSubmitRequest(
  values: EnquiryFormValues
): EnquiryItemsRequest {
  const items = values.lines
    .map((line) => {
      const { kind, id } = parseCatalogItemKey(line.catalogItemKey);
      const qty = line.qty.trim();
      if (!kind || !id || qty === "") return null;
      const lineId =
        line.serverLineId?.trim() || line.clientKey?.trim() || "";
      if (!wireUuidSchema.safeParse(lineId).success) return null;
      return {
        id: lineId,
        matched_item_id: kind === "item" ? id : null,
        matched_temp_item_id: kind === "temp" ? id : null,
        qty,
      };
    })
    .filter((row) => row !== null);

  return enquiryItemsRequestSchema.parse({ items });
}

export function enquiryItemsToFormLines(
  items: EnquiryItem[]
): EnquiryFormValues["lines"] {
  const active = items.filter((item) => !item.isDeleted);
  if (active.length === 0) {
    return [createEmptyEnquiryLine()];
  }
  return active.map((item) => enquiryItemToFormLine(item));
}

function enquiryItemToFormLine(item: EnquiryItem): EnquiryFormValues["lines"][number] {
  const catalogItemKey =
    item.matchedItemId != null
      ? toCatalogItemKey("item", item.matchedItemId)
      : item.matchedTempItemId != null
        ? toCatalogItemKey("temp", item.matchedTempItemId)
        : undefined;
  const extractedQtyRaw = item.extractedQty?.trim() ?? "";
  const extractedQty = extractedQtyRaw
    ? formatInventoryQtyForFormInput(extractedQtyRaw)
    : "";
  const qtySource = item.qty?.trim() || extractedQtyRaw || "";
  const qty = qtySource ? formatInventoryQtyForFormInput(qtySource) : "";
  return {
    clientKey: item.id,
    serverLineId: item.id,
    catalogItemKey,
    qty,
    ...(item.extractedItemName
      ? { extractedItemName: item.extractedItemName }
      : {}),
    ...(item.extractedSkuCode ? { extractedSkuCode: item.extractedSkuCode } : {}),
    ...(extractedQty ? { extractedQty } : {}),
    ...(item.matchingStatus
      ? { matchingStatus: item.matchingStatus }
      : {}),
  };
}

export function enquiryDetailToFormValues(detail: EnquiryDetail): EnquiryFormValues {
  const partyValue = detail.customerId
    ? `customer:${detail.customerId}`
    : detail.leadId
      ? `lead:${detail.leadId}`
      : "";

  const lines = enquiryItemsToFormLines(detail.items);

  return {
    partyValue,
    mobile: detail.mobileNumber ?? "",
    partyTypeLabel: detail.customerId ? "Customer" : detail.leadId ? "Lead" : "",
    salesExecutiveId: detail.salesExecutive ?? "",
    backupExecutiveIds: (detail.backupExecutive ?? []).filter(
      (id) => id !== (detail.salesExecutive ?? "")
    ),
    referredBy: detail.referredBy ?? "",
    isPosSale: detail.isPosSale ?? false,
    reason: detail.reason ?? "",
    lines,
  };
}