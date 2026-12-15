import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnListResponseDtoSchema,
  listGrnsQuerySchema,
  normalizeGrnDetail,
  type GrnDetail,
  type ListGrnsQuery,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type GrnListPage = {
  items: GrnDetail[];
  limit: number;
  offset: number;
  total: number;
};

export async function listGrns(query: ListGrnsQuery = {}): Promise<GrnListPage> {
  const params = listGrnsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(GRN_API.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = grnListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeGrnDetail),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}