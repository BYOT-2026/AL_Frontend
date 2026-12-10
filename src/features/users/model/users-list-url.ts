export type UsersListStatusFilter = "active" | "disabled";

export type UsersListUrlState = {
  page: number;
  status?: UsersListStatusFilter;
  role?: string;
};

const MAX_PAGE = 10_000;

function parsePage(value: string | null): number {
  if (value == null || value.trim() === "") return 1;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, MAX_PAGE);
}

function parseStatus(
  value: string | null
): UsersListStatusFilter | undefined {
  if (value === "active" || value === "disabled") return value;
  return undefined;
}

export function parseUsersListUrl(
  params: URLSearchParams
): UsersListUrlState {
  const role = params.get("role")?.trim();
  return {
    page: parsePage(params.get("page")),
    status: parseStatus(params.get("status")),
    role: role || undefined,
  };
}

export function usersListOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

export function serializeUsersListUrl(state: UsersListUrlState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.page > 1) params.set("page", String(state.page));
  if (state.status) params.set("status", state.status);
  if (state.role) params.set("role", state.role);
  return params;
}

export function usersListUrlPatch(state: UsersListUrlState): string {
  const qs = serializeUsersListUrl(state).toString();
  return qs ? `?${qs}` : "";
}