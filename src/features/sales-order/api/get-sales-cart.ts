import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { SALES_ORDER_API } from "@/features/sales-order/api/endpoints";
import {
  salesCartSchema,
  type SalesCart,
} from "@/features/sales-order/model/sales-cart";

export async function getSalesCart(id: string): Promise<SalesCart> {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.cart(id)
  );
  const parsed = salesCartSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Sales Cart response was unexpected.",
      retryable: false,
      cause: parsed.error.issues,
    });
  }
  return parsed.data;
}
