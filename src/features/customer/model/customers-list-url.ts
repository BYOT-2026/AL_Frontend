import {
  applyMasterActiveDisabledStatusViewToParams,
  masterActiveDisabledApiStatus,
  parseMasterActiveDisabledStatusView,
  type MasterActiveDisabledListViewFilter,
} from "@/lib/masters/master-active-disabled-list-url";

export type CustomersListUrlState = {
  page: number;
  q: string;
  statusView: MasterActiveDisabledListViewFilter;
};

export type { MasterActiveDisabledListViewFilter as CustomersListViewFilter };

export function parseCustomersListUrl(
  searchParams: URLSearchParams
): CustomersListUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  return {
    page,
    q: searchParams.get("q")?.trim() ?? "",
    statusView: parseMasterActiveDisabledStatusView(searchParams),
  };
}

export function customersListApiStatus(
  view: MasterActiveDisabledListViewFilter
): "active" | "disabled" | undefined {
  return masterActiveDisabledApiStatus(view);
}

export function customersListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export function customersListUrlPatch(
  patch: Partial<CustomersListUrlState>
): string {
  const params = new URLSearchParams();
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";
  const statusView = patch.statusView ?? "active";

  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  applyMasterActiveDisabledStatusViewToParams(params, statusView);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}