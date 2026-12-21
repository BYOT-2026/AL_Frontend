export type QuotationsListUrlState = {
  page: number;
};

export function parseQuotationsListUrl(
  searchParams: URLSearchParams
): QuotationsListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return { page };
}

export function quotationsListUrlPatch(
  patch: Partial<QuotationsListUrlState>
): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  if (page > 1) params.set("page", String(page));
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}