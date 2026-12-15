export const GRN_API = {
  list: "/api/v1/grns",
  create: "/api/v1/grns",
  byId: (grnId: string) => `/api/v1/grns/${encodeURIComponent(grnId)}`,
  submit: (grnId: string) =>
    `/api/v1/grns/${encodeURIComponent(grnId)}/submit`,
  cancel: (grnId: string) =>
    `/api/v1/grns/${encodeURIComponent(grnId)}/cancel`,
} as const;