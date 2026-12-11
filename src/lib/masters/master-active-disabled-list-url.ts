/** Toolbar + URL: default list is active-only (no `status` query param). */
export type MasterActiveDisabledListViewFilter = "active" | "disabled" | "all";

export function parseMasterActiveDisabledStatusView(
  params: URLSearchParams
): MasterActiveDisabledListViewFilter {
  const raw = params.get("status");
  if (raw === "disabled" || raw === "all") return raw;
  return "active";
}

export function masterActiveDisabledApiStatus(
  view: MasterActiveDisabledListViewFilter
): "active" | "disabled" | undefined {
  if (view === "all") return undefined;
  return view;
}

export function applyMasterActiveDisabledStatusViewToParams(
  params: URLSearchParams,
  view: MasterActiveDisabledListViewFilter
): void {
  if (view === "disabled" || view === "all") {
    params.set("status", view);
  }
}