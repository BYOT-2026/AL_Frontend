import { STOCK_ADJUSTMENT_API } from "@/features/stock-adjustment/api/endpoints";
import {
  listStockAdjustmentsQuerySchema,
  normalizeStockAdjustment,
  stockAdjustmentListResponseDtoSchema,
  type ListStockAdjustmentsQuery,
  type StockAdjustment,
} from "@/features/stock-adjustment/model/stock-adjustment.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type StockAdjustmentListPage = {
  items: StockAdjustment[];
  limit: number;
  offset: number;
  total: number;
};

export async function listStockAdjustments(
  query: ListStockAdjustmentsQuery = {}
): Promise<StockAdjustmentListPage> {
  const params = listStockAdjustmentsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(STOCK_ADJUSTMENT_API.list, {
    query: {
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = stockAdjustmentListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Stock adjustments list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeStockAdjustment),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}