const BASE = "/api/v1/purchase-orders" as const;

export const PURCHASE_ORDER_API = {
  list: BASE,
  byId: (id: string) => `${BASE}/${encodeURIComponent(id)}`,
  submit: (id: string) => `${BASE}/${encodeURIComponent(id)}/submit`,
  cancel: (id: string) => `${BASE}/${encodeURIComponent(id)}/cancel`,
  remarks: (id: string) => `${BASE}/${encodeURIComponent(id)}/remarks`,
} as const;