import { LEAD_API } from "@/features/lead/api/endpoints";
import {
  leadListResponseDtoSchema,
  listLeadsQuerySchema,
  normalizeLead,
  type Lead,
  type ListLeadsQuery,
} from "@/features/lead/model/lead.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type LeadListPage = {
  items: Lead[];
  limit: number;
  offset: number;
  total: number;
};

export async function listLeads(query: ListLeadsQuery = {}): Promise<LeadListPage> {
  const params = listLeadsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(LEAD_API.list, {
    query: {
      ...(params.converted !== undefined ? { converted: params.converted } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = leadListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Leads list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeLead),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}