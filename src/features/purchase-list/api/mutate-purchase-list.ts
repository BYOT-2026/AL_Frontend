import { PURCHASE_LIST_API } from "@/features/purchase-list/api/endpoints";
import {
  normalizePurchaseListItem,
  purchaseListItemsResponseSchema,
  type PurchaseListItem,
} from "@/features/purchase-list/model/purchase-list.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { z } from "zod";
import { apiIdSchema } from "@/lib/api/id";

const submitResponseSchema = z.object({
  batch_id: apiIdSchema,
  batch_no: z.string(),
  purchase_list_item_ids: z.array(apiIdSchema),
});

export type PurchaseListManualRowCreateInput = {
  itemId?: string;
  requestedQty?: string;
  plant?: string;
};

/** Wire body for POST /api/v1/purchase-list/items (manual draft row). */
export function purchaseListManualRowCreateWire(
  input?: PurchaseListManualRowCreateInput
): {
  source_type: "Manual";
  item_id?: string;
  requested_qty: string;
  plant: string;
} {
  return {
    source_type: "Manual",
    requested_qty: input?.requestedQty ?? "0",
    plant: input?.plant ?? "",
    ...(input?.itemId !== undefined ? { item_id: input.itemId } : {}),
  };
}

export async function createPurchaseListManualRow(
  input?: PurchaseListManualRowCreateInput
): Promise<PurchaseListItem[]> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    PURCHASE_LIST_API.items,
    purchaseListManualRowCreateWire(input)
  );
  const parsed = purchaseListItemsResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase list create response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.items.map(normalizePurchaseListItem);
}

export async function patchPurchaseListItem(
  id: string,
  input: { itemId?: string; requestedQty?: string; plant?: string }
): Promise<PurchaseListItem[]> {
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    PURCHASE_LIST_API.itemById(id),
    {
      ...(input.itemId !== undefined ? { item_id: input.itemId } : {}),
      ...(input.requestedQty !== undefined
        ? { requested_qty: input.requestedQty }
        : {}),
      ...(input.plant !== undefined ? { plant: input.plant } : {}),
    }
  );
  const parsed = purchaseListItemsResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase list patch response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.items.map(normalizePurchaseListItem);
}

export async function deletePurchaseListManualRow(
  id: string
): Promise<PurchaseListItem[]> {
  const api = createAppApiClient();
  const { data } = await api.delete<unknown>(PURCHASE_LIST_API.itemById(id));
  const parsed = purchaseListItemsResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase list delete response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.items.map(normalizePurchaseListItem);
}

export async function submitPurchaseList(input: {
  itemIds: string[];
  idempotencyKey: string;
}): Promise<{ batchNo: string }> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_LIST_API.submit, {
    purchase_list_item_ids: input.itemIds,
    idempotency_key: input.idempotencyKey,
  });
  const parsed = submitResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase list submit response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return { batchNo: parsed.data.batch_no };
}
