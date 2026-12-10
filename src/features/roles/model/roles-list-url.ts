/** Mirrors users list URL — roles API returns all items; filter client-side. */
export type RolesListStatusFilter = "active" | "disabled";

export type RolesListViewFilter = RolesListStatusFilter | "all";

export type RolesListUrlState = {
  statusView: RolesListViewFilter;
};

export function parseRolesListUrl(params: URLSearchParams): RolesListUrlState {
  const raw = params.get("status");
  const statusView: RolesListViewFilter =
    raw === "disabled" || raw === "all" ? raw : "active";
  return { statusView };
}

export function rolesListUrlPatch(state: RolesListUrlState): string {
  if (state.statusView === "active") return "";
  const params = new URLSearchParams();
  params.set("status", state.statusView);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}