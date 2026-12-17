export const QUOTATION_API = {
  list: "/api/v1/quotations",
  byId: (quotationId: string) =>
    `/api/v1/quotations/${encodeURIComponent(quotationId)}`,
  submit: (quotationId: string) =>
    `/api/v1/quotations/${encodeURIComponent(quotationId)}/submit`,
  exportPdf: (quotationId: string) =>
    `/api/v1/quotations/${encodeURIComponent(quotationId)}/export/pdf`,
  exportExcel: (quotationId: string) =>
    `/api/v1/quotations/${encodeURIComponent(quotationId)}/export/excel`,
  deleteItem: (quotationId: string, quotationItemId: string) =>
    `/api/v1/quotations/${encodeURIComponent(quotationId)}/items/${encodeURIComponent(quotationItemId)}`,
  itemSplits: (quotationItemId: string) =>
    `/api/v1/quotation-items/${encodeURIComponent(quotationItemId)}/splits`,
  itemServiceItems: (quotationItemId: string) =>
    `/api/v1/quotation-items/${encodeURIComponent(quotationItemId)}/service-items`,
} as const;