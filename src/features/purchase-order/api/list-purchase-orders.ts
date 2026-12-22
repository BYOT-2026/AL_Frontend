import { PURCHASE_ORDER_API } from "@/features/purchase-order/api/endpoints";
import {
  normalizePurchaseOrderListItem,
  purchaseOrderListResponseSchema,
  type PurchaseOrderListItem,
} from "@/features/purchase-order/model/purchase-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listPurchaseOrders(query?: {
  limit?: number;
  offset?: number;
}): Promise<{
  items: PurchaseOrderListItem[];
  total: number;
  limit: number;
  offset: number;
}> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(PURCHASE_ORDER_API.list, {
    query: {
      ...(query?.limit !== undefined ? { limit: query.limit } : {}),
      ...(query?.offset !== undefined ? { offset: query.offset } : {}),
    },
  });
  const parsed = purchaseOrderListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase order list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return {
    items: parsed.data.items.map(normalizePurchaseOrderListItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}