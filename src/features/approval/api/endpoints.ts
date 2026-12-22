const BASE = "/api/v1/approvals" as const;

export const APPROVAL_API = {
  list: BASE,
  byId: (id: string) => `${BASE}/${encodeURIComponent(id)}`,
  approve: (id: string) => `${BASE}/${encodeURIComponent(id)}/approve`,
  reject: (id: string) => `${BASE}/${encodeURIComponent(id)}/reject`,
} as const;
