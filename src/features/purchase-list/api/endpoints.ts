const ITEMS = "/api/v1/purchase-list/items" as const;
const SUBMIT = "/api/v1/purchase-list/submit" as const;
const QUEUE = "/api/v1/purchase-queue" as const;

export const PURCHASE_LIST_API = {
  items: ITEMS,
  itemById: (id: string) => `${ITEMS}/${encodeURIComponent(id)}`,
  submit: SUBMIT,
  queue: QUEUE,
  queueCancel: `${QUEUE}/cancel`,
} as const;