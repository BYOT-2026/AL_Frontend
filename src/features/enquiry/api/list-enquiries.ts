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

/** Backend caps each list request at 100 rows. */
export const ENQUIRY_LIST_API_MAX_LIMIT = 100;

/** Max enquiries loaded for client-side list search across table columns. */
export const ENQUIRY_LIST_SEARCH_SCAN_MAX_ITEMS = 500;

export async function listEnquiriesForSearchScan(
  query: Pick<ListEnquiriesQuery, "status">
): Promise<EnquiryListPage> {
  const items: Enquiry[] = [];
  let offset = 0;
  let total = 0;

  while (items.length < ENQUIRY_LIST_SEARCH_SCAN_MAX_ITEMS) {
    const page = await listEnquiries({
      ...query,
      limit: ENQUIRY_LIST_API_MAX_LIMIT,
      offset,
    });
    total = page.total;
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= total) {
      break;
    }
    offset += page.items.length;
  }

  const scanned = items.slice(0, ENQUIRY_LIST_SEARCH_SCAN_MAX_ITEMS);
  return {
    items: scanned,
    limit: scanned.length,
    offset: 0,
    total,
  };
}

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