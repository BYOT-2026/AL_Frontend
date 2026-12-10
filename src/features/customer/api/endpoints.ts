export const CUSTOMER_ENDPOINTS = {
  list: "/api/v1/customers",
  create: "/api/v1/customers",
  byId: (customerId: string) =>
    `/api/v1/customers/${encodeURIComponent(customerId)}`,
} as const;