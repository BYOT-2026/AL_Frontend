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

/** Backend caps each list request at 100 rows. */
export const GRN_LIST_API_MAX_LIMIT = 100;

/** Max GRNs loaded for client-side list search (supplier name, etc.). */
export const GRN_LIST_SEARCH_SCAN_MAX_ITEMS = 500;

/** Paginates at `GRN_LIST_API_MAX_LIMIT` until scan cap or list end. */
export async function listGrnsForSearchScan(
  query: Pick<ListGrnsQuery, "status">
): Promise<GrnListPage> {
  const items: GrnDetail[] = [];
  let offset = 0;
  let total = 0;

  while (items.length < GRN_LIST_SEARCH_SCAN_MAX_ITEMS) {
    const page = await listGrns({
      ...query,
      limit: GRN_LIST_API_MAX_LIMIT,
      offset,
    });
    total = page.total;
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= total) {
      break;
    }
    offset += page.items.length;
  }

  const scanned = items.slice(0, GRN_LIST_SEARCH_SCAN_MAX_ITEMS);
  return {
    items: scanned,
    limit: scanned.length,
    offset: 0,
    total,
  };
}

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