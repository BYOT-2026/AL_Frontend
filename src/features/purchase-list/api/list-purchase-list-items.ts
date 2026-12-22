import { PURCHASE_LIST_API } from "@/features/purchase-list/api/endpoints";
import {
  normalizePurchaseListItem,
  purchaseListItemsResponseSchema,
  type PurchaseListItem,
} from "@/features/purchase-list/model/purchase-list.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listPurchaseListItems(input: {
  state: "Draft" | "Submitted";
}): Promise<PurchaseListItem[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(PURCHASE_LIST_API.items, {
    query: { state: input.state },
  });
  const parsed = purchaseListItemsResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.items.map(normalizePurchaseListItem);
}