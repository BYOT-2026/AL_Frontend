export type SalesOrdersListUrlState = {
  page: number;
  q: string;
};

export function parseSalesOrdersListUrl(
  searchParams: URLSearchParams
): SalesOrdersListUrlState {
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  return {
    page,
    q: searchParams.get("q") ?? "",
  };
}

export function salesOrdersListUrlPatch(
  state: SalesOrdersListUrlState
): string {
  const params = new URLSearchParams();
  if (state.page > 1) params.set("page", String(state.page));
  const q = state.q.trim();
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `?${query}` : "";
}
