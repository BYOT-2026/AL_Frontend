import {
  applyLeadMockListViewToParams,
  leadMockListApiConverted,
  parseLeadMockListView,
  type LeadMockListViewFilter,
} from "@/lib/masters/lead-mock-list-url";

export type TempItemsListUrlState = {
  page: number;
  q: string;
  statusView: LeadMockListViewFilter;
};

export type { LeadMockListViewFilter as TempItemsListViewFilter };

export function parseTempItemsListUrl(
  searchParams: URLSearchParams
): TempItemsListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
    statusView: parseLeadMockListView(searchParams),
  };
}

export function tempItemsListApiConverted(
  view: LeadMockListViewFilter
): boolean | undefined {
  return leadMockListApiConverted(view);
}

export function tempItemsListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function tempItemsListUrlPatch(
  patch: Partial<TempItemsListUrlState>
): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";
  const statusView = patch.statusView ?? "active";

  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  applyLeadMockListViewToParams(params, statusView);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}