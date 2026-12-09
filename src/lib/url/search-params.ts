/**
 * URL search-param helpers for shareable navigation state.
 * Prefer Next.js `useSearchParams` / `nuqs`-free parsing.
 *
 * Never place credentials, JWTs, or sensitive PII in the URL.
 */

export type SortDirection = "asc" | "desc";

export type ListUrlState = {
  q: string;
  page: number;
  pageSize: number;
  sort: string | null;
  direction: SortDirection;
};

export type ListUrlStateDefaults = {
  page?: number;
  pageSize?: number;
  sort?: string | null;
  direction?: SortDirection;
};

const DEFAULTS: Required<ListUrlStateDefaults> = {
  page: 1,
  pageSize: 20,
  sort: null,
  direction: "asc",
};

function parsePositiveInt(
  value: string | null,
  fallback: number,
  max = 10_000
): number {
  if (value == null || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export function parseListUrlState(
  params: URLSearchParams,
  defaults: ListUrlStateDefaults = {}
): ListUrlState {
  const merged = { ...DEFAULTS, ...defaults };
  const directionRaw = params.get("direction");
  const direction: SortDirection =
    directionRaw === "desc" || directionRaw === "asc"
      ? directionRaw
      : merged.direction;

  return {
    q: params.get("q")?.trim() ?? "",
    page: parsePositiveInt(params.get("page"), merged.page),
    pageSize: parsePositiveInt(params.get("pageSize"), merged.pageSize, 100),
    sort: params.get("sort")?.trim() || merged.sort,
    direction,
  };
}

/**
 * Serialize list state. Omits default values to keep URLs short.
 */
export function serializeListUrlState(
  state: Partial<ListUrlState>,
  defaults: ListUrlStateDefaults = {}
): URLSearchParams {
  const merged = { ...DEFAULTS, ...defaults };
  const params = new URLSearchParams();

  if (state.q && state.q.trim()) params.set("q", state.q.trim());
  if (state.page != null && state.page !== merged.page) {
    params.set("page", String(state.page));
  }
  if (state.pageSize != null && state.pageSize !== merged.pageSize) {
    params.set("pageSize", String(state.pageSize));
  }
  if (state.sort) params.set("sort", state.sort);
  if (state.direction && state.direction !== merged.direction) {
    params.set("direction", state.direction);
  }

  return params;
}

export function resetListUrlState(
  defaults: ListUrlStateDefaults = {}
): ListUrlState {
  const merged = { ...DEFAULTS, ...defaults };
  return {
    q: "",
    page: merged.page,
    pageSize: merged.pageSize,
    sort: merged.sort,
    direction: merged.direction,
  };
}
