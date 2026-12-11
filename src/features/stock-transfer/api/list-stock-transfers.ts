import { STOCK_TRANSFER_API } from "@/features/stock-transfer/api/endpoints";
import {
  listStockTransfersQuerySchema,
  normalizeStockTransfer,
  stockTransferListResponseDtoSchema,
  type ListStockTransfersQuery,
  type StockTransfer,
} from "@/features/stock-transfer/model/stock-transfer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type StockTransferListPage = {
  items: StockTransfer[];
  limit: number;
  offset: number;
  total: number;
};

export async function listStockTransfers(
  query: ListStockTransfersQuery = {}
): Promise<StockTransferListPage> {
  const params = listStockTransfersQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(STOCK_TRANSFER_API.list, {
    query: {
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = stockTransferListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Stock transfers list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeStockTransfer),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}