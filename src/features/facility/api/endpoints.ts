export const FACILITY_ENDPOINTS = {
  list: "/api/v1/facilities",
  create: "/api/v1/facilities",
  byId: (facilityId: string) =>
    `/api/v1/facilities/${encodeURIComponent(facilityId)}`,
} as const;