export type UsersListStatusFilter = "active" | "disabled";

/** URL toolbar: default is active-only (no `status` query param). */
export type UsersListViewFilter = UsersListStatusFilter | "all";

export type UsersListUrlState = {
  page: number;
  statusView: UsersListViewFilter;
  role?: string;
};

export function usersListApiStatus(
  view: UsersListViewFilter
): UsersListStatusFilter | undefined {
  if (view === "all") return undefined;
  return view;
}

const MAX_PAGE = 10_000;

function parsePage(value: string | null): number {
  if (value == null || value.trim() === "") return 1;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, MAX_PAGE);
}

function parseStatusView(value: string | null): UsersListViewFilter {
  if (value === "disabled" || value === "all") return value;
  return "active";
}

export function parseUsersListUrl(
  params: URLSearchParams
): UsersListUrlState {
  const role = params.get("role")?.trim();
  return {
    page: parsePage(params.get("page")),
    statusView: parseStatusView(params.get("status")),
    role: role || undefined,
  };
}

export function usersListOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

export function serializeUsersListUrl(state: UsersListUrlState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.page > 1) params.set("page", String(state.page));
  if (state.statusView !== "active") {
    params.set("status", state.statusView);
  }
  if (state.role) params.set("role", state.role);
  return params;
}

export function usersListUrlPatch(state: UsersListUrlState): string {
  const qs = serializeUsersListUrl(state).toString();
  return qs ? `?${qs}` : "";
}