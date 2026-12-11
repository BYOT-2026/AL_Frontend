import {
  applyLeadMockListViewToParams,
  leadMockListApiConverted,
  parseLeadMockListView,
  type LeadMockListViewFilter,
} from "@/lib/masters/lead-mock-list-url";

export type LeadsListUrlState = {
  page: number;
  q: string;
  statusView: LeadMockListViewFilter;
};

export type { LeadMockListViewFilter as LeadsListViewFilter };

export function parseLeadsListUrl(
  searchParams: URLSearchParams
): LeadsListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
    statusView: parseLeadMockListView(searchParams),
  };
}

export function leadsListApiConverted(
  view: LeadMockListViewFilter
): boolean | undefined {
  return leadMockListApiConverted(view);
}

export function leadsListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function leadsListUrlPatch(patch: Partial<LeadsListUrlState>): string {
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