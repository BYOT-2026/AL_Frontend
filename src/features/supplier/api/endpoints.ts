export const SUPPLIER_ENDPOINTS = {
  list: "/api/v1/suppliers",
  create: "/api/v1/suppliers",
  byId: (supplierId: string) =>
    `/api/v1/suppliers/${encodeURIComponent(supplierId)}`,
} as const;