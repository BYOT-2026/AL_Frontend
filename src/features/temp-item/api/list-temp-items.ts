import { TEMP_ITEM_API } from "@/features/temp-item/api/endpoints";
import {
  listTempItemsQuerySchema,
  normalizeTempItem,
  tempItemListResponseDtoSchema,
  type ListTempItemsQuery,
  type TempItem,
} from "@/features/temp-item/model/temp-item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type TempItemListPage = {
  items: TempItem[];
  limit: number;
  offset: number;
  total: number;
};

export async function listTempItems(
  query: ListTempItemsQuery = {}
): Promise<TempItemListPage> {
  const params = listTempItemsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(TEMP_ITEM_API.list, {
    query: {
      ...(params.converted !== undefined ? { converted: params.converted } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = tempItemListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Mocks list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeTempItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}