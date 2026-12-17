import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  normalizeQuotationListItem,
  quotationListResponseDtoSchema,
  type QuotationListItemModel,
} from "@/features/quotation/model/quotation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type ListQuotationsQuery = {
  status?: string;
  q?: string;
  limit?: number;
  offset?: number;
};

export type QuotationListPage = {
  items: QuotationListItemModel[];
  limit: number;
  offset: number;
  total: number;
};

export async function listQuotations(
  query: ListQuotationsQuery = {}
): Promise<QuotationListPage> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(QUOTATION_API.list, {
    query: {
      ...(query.status ? { status: query.status } : {}),
      ...(query.q ? { q: query.q } : {}),
      ...(query.limit !== undefined ? { limit: query.limit } : {}),
      ...(query.offset !== undefined ? { offset: query.offset } : {}),
    },
  });

  const parsed = quotationListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeQuotationListItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}