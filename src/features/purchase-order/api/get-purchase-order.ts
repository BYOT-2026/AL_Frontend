import { PURCHASE_ORDER_API } from "@/features/purchase-order/api/endpoints";
import {
  normalizePurchaseOrderDetail,
  purchaseOrderDetailSchema,
  type PurchaseOrderDetail,
} from "@/features/purchase-order/model/purchase-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getPurchaseOrderById(id: string): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(PURCHASE_ORDER_API.byId(id));
  const parsed = purchaseOrderDetailSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase order detail payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizePurchaseOrderDetail(parsed.data);
}