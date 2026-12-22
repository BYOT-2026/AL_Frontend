const BASE = "/api/v1/sales-orders" as const;

export const SALES_ORDER_API = {
  list: BASE,
  byId: (id: string) => `${BASE}/${encodeURIComponent(id)}`,
  cart: (id: string) => `${BASE}/${encodeURIComponent(id)}/cart`,
  confirm: (id: string) => `${BASE}/${encodeURIComponent(id)}/confirm`,
  slips: (id: string) => `${BASE}/${encodeURIComponent(id)}/slips`,
  slip: (id: string) => `/api/v1/sales-slips/${encodeURIComponent(id)}`,
  previewBill: (id: string) =>
    `${BASE}/${encodeURIComponent(id)}/final-orders/preview`,
  createBill: (id: string) => `${BASE}/${encodeURIComponent(id)}/final-orders`,
  finalOrders: "/api/v1/final-orders",
  finalOrder: (id: string) => `/api/v1/final-orders/${encodeURIComponent(id)}`,
  tally: (id: string) => `/api/v1/final-orders/${encodeURIComponent(id)}/tally`,
  submitFinalOrder: (id: string) =>
    `/api/v1/final-orders/${encodeURIComponent(id)}/submit`,
  cancel: (id: string) => `${BASE}/${encodeURIComponent(id)}/cancel`,
} as const;
