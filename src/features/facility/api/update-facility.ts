import { FACILITY_ENDPOINTS } from "@/features/facility/api/endpoints";
import {
  facilityResponseDtoSchema,
  facilityUpdateRequestSchema,
  normalizeFacility,
  type Facility,
  type FacilityUpdateRequest,
} from "@/features/facility/model/facility.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateFacility(
  facilityId: string,
  patch: FacilityUpdateRequest
): Promise<Facility> {
  const body = facilityUpdateRequestSchema.parse(patch);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    FACILITY_ENDPOINTS.byId(facilityId),
    body
  );

  const parsed = facilityResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Facility was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeFacility(parsed.data);
}