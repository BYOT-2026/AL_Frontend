export type QuotationsListUrlState = {
  page: number;
  q: string;
};

export function parseQuotationsListUrl(
  searchParams: URLSearchParams
): QuotationsListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return {
    page,
    q: searchParams.get("q") ?? "",
  };
}

export function quotationsListUrlPatch(
  state: QuotationsListUrlState
): string {
  const params = new URLSearchParams();
  if (state.page > 1) params.set("page", String(state.page));
  const q = state.q.trim();
  if (q) params.set("q", q);
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}