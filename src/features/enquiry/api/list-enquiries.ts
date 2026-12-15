import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryListResponseDtoSchema,
  listEnquiriesQuerySchema,
  normalizeEnquiryListItem,
  type Enquiry,
  type ListEnquiriesQuery,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type EnquiryListPage = {
  items: Enquiry[];
  limit: number;
  offset: number;
  total: number;
};

export async function listEnquiries(
  query: ListEnquiriesQuery = {}
): Promise<EnquiryListPage> {
  const params = listEnquiriesQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ENQUIRY_API.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = enquiryListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiries list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeEnquiryListItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}