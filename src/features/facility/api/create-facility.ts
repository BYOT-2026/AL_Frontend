import { FACILITY_ENDPOINTS } from "@/features/facility/api/endpoints";
import {
  facilityCreateRequestSchema,
  facilityResponseDtoSchema,
  normalizeFacility,
  type Facility,
  type FacilityCreateRequest,
} from "@/features/facility/model/facility.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createFacility(
  body: FacilityCreateRequest
): Promise<Facility> {
  const payload = facilityCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(FACILITY_ENDPOINTS.create, payload);

  const parsed = facilityResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Facility was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeFacility(parsed.data);
}