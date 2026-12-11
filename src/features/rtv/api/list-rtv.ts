import { RTV_API } from "@/features/rtv/api/endpoints";
import {
  listRtvQuerySchema,
  normalizeRtv,
  rtvListResponseDtoSchema,
  type ListRtvQuery,
  type RtvRecord,
} from "@/features/rtv/model/rtv.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type RtvListPage = {
  items: RtvRecord[];
  limit: number;
  offset: number;
  total: number;
};

export async function listRtv(query: ListRtvQuery = {}): Promise<RtvListPage> {
  const params = listRtvQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(RTV_API.list, {
    query: {
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = rtvListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "RTV list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeRtv),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}