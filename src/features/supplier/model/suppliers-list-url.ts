export type SuppliersListUrlState = {
  page: number;
  q: string;
};

export function parseSuppliersListUrl(
  searchParams: URLSearchParams
): SuppliersListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
  };
}

export function suppliersListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function suppliersListUrlPatch(
  patch: Partial<SuppliersListUrlState>
): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";

  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}