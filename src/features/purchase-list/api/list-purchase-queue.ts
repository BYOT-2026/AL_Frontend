import { PURCHASE_LIST_API } from "@/features/purchase-list/api/endpoints";
import {
  normalizePurchaseQueueItem,
  purchaseQueueResponseSchema,
  type PurchaseQueueItem,
} from "@/features/purchase-list/model/purchase-list.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listPurchaseQueue(): Promise<PurchaseQueueItem[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(PURCHASE_LIST_API.queue);
  const parsed = purchaseQueueResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase queue payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.items.map(normalizePurchaseQueueItem);
}
