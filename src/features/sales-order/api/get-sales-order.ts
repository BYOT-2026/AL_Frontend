import { SALES_ORDER_API } from "@/features/sales-order/api/endpoints";
import {
  normalizeSalesOrderDetail,
  salesOrderDetailResponseSchema,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getSalesOrderById(id: string): Promise<SalesOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(SALES_ORDER_API.byId(id));
  const parsed = salesOrderDetailResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Sales order detail payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizeSalesOrderDetail(parsed.data);
}
