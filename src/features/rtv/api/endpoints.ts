/** OpenAPI: list RTV + mark sent */
export const RTV_API = {
  list: "/api/v1/rtv",
  send: (rtvId: string) => `/api/v1/rtv/${encodeURIComponent(rtvId)}/send`,
} as const;