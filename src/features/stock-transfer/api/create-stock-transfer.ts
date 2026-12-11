import { STOCK_TRANSFER_API } from "@/features/stock-transfer/api/endpoints";
import {
  normalizeStockTransfer,
  stockTransferCreateRequestSchema,
  stockTransferResponseDtoSchema,
  type StockTransfer,
  type StockTransferCreateRequest,
} from "@/features/stock-transfer/model/stock-transfer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createStockTransfer(
  body: StockTransferCreateRequest
): Promise<StockTransfer> {
  const payload = stockTransferCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(STOCK_TRANSFER_API.list, payload);

  const parsed = stockTransferResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Stock transfer was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeStockTransfer(parsed.data);
}