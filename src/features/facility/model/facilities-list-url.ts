import type { FacilityKind } from "@/features/facility/model/facility.types";

export type FacilitiesListUrlState = {
  page: number;
  q: string;
  kind?: FacilityKind;
};

export function parseFacilitiesListUrl(
  searchParams: URLSearchParams
): FacilitiesListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const kindParam = searchParams.get("kind");
  const kind =
    kindParam === "store" || kindParam === "warehouse" ? kindParam : undefined;

  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
    kind,
  };
}

export function facilitiesListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function facilitiesListUrlPatch(
  patch: Partial<FacilitiesListUrlState>
): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";
  const kind = patch.kind;

  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  if (kind) params.set("kind", kind);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}