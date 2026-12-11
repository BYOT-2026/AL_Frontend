import { WASTAGE_API } from "@/features/wastage/api/endpoints";
import {
  listWastageQuerySchema,
  normalizeWastage,
  wastageListResponseDtoSchema,
  type ListWastageQuery,
  type WastageRecord,
} from "@/features/wastage/model/wastage.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type WastageListPage = {
  items: WastageRecord[];
  limit: number;
  offset: number;
  total: number;
};

export async function listWastage(
  query: ListWastageQuery = {}
): Promise<WastageListPage> {
  const params = listWastageQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(WASTAGE_API.list, {
    query: {
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = wastageListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Wastage list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeWastage),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}