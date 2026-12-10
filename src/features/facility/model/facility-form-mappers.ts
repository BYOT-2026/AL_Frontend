import type { FacilityFormValues } from "@/features/facility/model/facility-form.schema";
import type {
  Facility,
  FacilityCreateRequest,
  FacilityUpdateRequest,
} from "@/features/facility/model/facility.types";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export function facilityToFormValues(facility: Facility): FacilityFormValues {
  return {
    name: facility.name,
    kind: facility.kind,
    address: facility.address ?? "",
    phone: facility.phone ?? "",
  };
}

export function toFacilityCreateRequest(
  values: FacilityFormValues
): FacilityCreateRequest {
  return {
    name: values.name.trim(),
    kind: values.kind,
    address: emptyToNull(values.address),
    phone: emptyToNull(values.phone),
  };
}

export function toFacilityUpdateRequest(
  values: FacilityFormValues
): FacilityUpdateRequest {
  return {
    name: values.name.trim(),
    kind: values.kind,
    address: emptyToNull(values.address),
    phone: emptyToNull(values.phone),
  };
}