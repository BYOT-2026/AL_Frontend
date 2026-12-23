export type FinalOrdersListUrlState = {
  page: number;
};

export function parseFinalOrdersListUrl(
  searchParams: URLSearchParams
): FinalOrdersListUrlState {
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  return { page };
}

export function finalOrdersListUrlPatch(
  state: FinalOrdersListUrlState
): string {
  if (state.page <= 1) return "";
  return `?page=${state.page}`;
}
