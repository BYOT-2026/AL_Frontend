import type { GrnStatus } from "@/features/grn/model/grn.types";

/** List toolbar filters (amend is not exposed in Phase 1 UI). */
export type GrnsListStatusFilter =
  | "all"
  | Exclude<GrnStatus, "amended">;

export type GrnsListUrlState = {
  page: number;
  q: string;
  statusView: GrnsListStatusFilter;
};

export function parseGrnsListUrl(
  searchParams: URLSearchParams
): GrnsListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const rawStatus = searchParams.get("status")?.trim().toLowerCase();
  const statusView: GrnsListStatusFilter =
    rawStatus === "draft" ||
    rawStatus === "submitted" ||
    rawStatus === "cancelled"
      ? rawStatus
      : "all";

  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
    statusView,
  };
}

export function grnsListApiStatus(
  view: GrnsListStatusFilter
): GrnStatus | undefined {
  return view === "all" ? undefined : view;
}

export function grnsListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function grnsListUrlPatch(patch: Partial<GrnsListUrlState>): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";
  const statusView = patch.statusView ?? "all";

  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  if (statusView !== "all") params.set("status", statusView);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}