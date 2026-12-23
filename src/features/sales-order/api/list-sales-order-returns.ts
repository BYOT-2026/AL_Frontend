import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import {
  salesOrderReturnListSchema,
  type SalesOrderReturn,
} from "@/features/sales-order/model/sales-order-returns";

const PAGE_SIZE = 50;

export async function listSalesOrderReturns(
  orderId: string
): Promise<SalesOrderReturn[]> {
  const items: SalesOrderReturn[] = [];
  let offset = 0;
  for (;;) {
    const { data } = await createAppApiClient().get<unknown>(
      `/api/v1/sales-orders/${encodeURIComponent(orderId)}/returns`,
      { query: { limit: PAGE_SIZE, offset } }
    );
    const parsed = salesOrderReturnListSchema.safeParse(data);
    if (!parsed.success) {
      throw createApiError({
        category: "unexpected",
        message: "Sales order returns response was unexpected.",
        retryable: false,
        cause: parsed.error.issues,
      });
    }
    items.push(...parsed.data.items);
    if (parsed.data.items.length === 0 || items.length >= parsed.data.total) {
      return items;
    }
    offset += parsed.data.items.length;
  }
}
