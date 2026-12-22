import { SALES_ORDER_API } from "@/features/sales-order/api/endpoints";
import {
  listSalesOrdersQuerySchema,
  normalizeSalesOrderListItem,
  salesOrderListResponseSchema,
  type ListSalesOrdersQuery,
  type SalesOrderListItem,
} from "@/features/sales-order/model/sales-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type SalesOrderListPage = {
  items: SalesOrderListItem[];
  limit: number;
  offset: number;
  total: number;
};

export async function listSalesOrders(
  query: ListSalesOrdersQuery = {}
): Promise<SalesOrderListPage> {
  const params = listSalesOrdersQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(SALES_ORDER_API.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = salesOrderListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Sales order list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeSalesOrderListItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}
