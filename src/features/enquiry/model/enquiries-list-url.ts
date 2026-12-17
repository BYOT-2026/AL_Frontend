export type EnquiriesListStatusFilter =
  | "all"
  | "draft"
  | "submitted"
  | "cancelled";

export type EnquiriesListUrlState = {
  page: number;
  q: string;
  statusView: EnquiriesListStatusFilter;
};

export function parseEnquiriesListUrl(
  searchParams: URLSearchParams
): EnquiriesListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const rawStatus = searchParams.get("status")?.trim().toLowerCase();
  const statusView: EnquiriesListStatusFilter =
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

export function enquiriesListApiStatus(
  view: EnquiriesListStatusFilter
): string | undefined {
  if (view === "all") return undefined;
  // API stores post-submit enquiries as `converted`; the list UI label is "Submitted".
  if (view === "submitted") return "converted";
  return view;
}

export function enquiriesListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function enquiriesListUrlPatch(
  patch: Partial<EnquiriesListUrlState>
): string {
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