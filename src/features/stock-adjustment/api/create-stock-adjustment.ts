import { STOCK_ADJUSTMENT_API } from "@/features/stock-adjustment/api/endpoints";
import {
  normalizeStockAdjustment,
  stockAdjustmentCreateRequestSchema,
  stockAdjustmentResponseDtoSchema,
  type StockAdjustment,
  type StockAdjustmentCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createStockAdjustment(
  body: StockAdjustmentCreateRequest
): Promise<StockAdjustment> {
  const payload = stockAdjustmentCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(STOCK_ADJUSTMENT_API.list, payload);

  const parsed = stockAdjustmentResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Stock adjustment was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeStockAdjustment(parsed.data);
}