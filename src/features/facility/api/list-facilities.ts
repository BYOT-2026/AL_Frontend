import { FACILITY_ENDPOINTS } from "@/features/facility/api/endpoints";
import {
  facilityListResponseDtoSchema,
  listFacilitiesQuerySchema,
  normalizeFacility,
  type Facility,
  type ListFacilitiesQuery,
} from "@/features/facility/model/facility.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type FacilityListPage = {
  items: Facility[];
  limit: number;
  offset: number;
  total: number;
};

export async function listFacilities(
  query: ListFacilitiesQuery = {}
): Promise<FacilityListPage> {
  const params = listFacilitiesQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(FACILITY_ENDPOINTS.list, {
    query: {
      ...(params.kind ? { kind: params.kind } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = facilityListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Facilities list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeFacility),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}