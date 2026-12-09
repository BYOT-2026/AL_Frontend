/**
 * Shared HTTP client types.
 * Transport-only — feature modules define their own request/response DTOs.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryParamPrimitive = string | number | boolean;
export type QueryParamValue =
  | QueryParamPrimitive
  | null
  | undefined
  | ReadonlyArray<QueryParamPrimitive | null | undefined>;

export type QueryParams = Record<string, QueryParamValue>;

export type ApiRequestHeaders = HeadersInit;

/**
 * Extension hooks for future JWT / session transport (owned by IAM).
 * The foundation client invokes these when provided; it does not implement auth.
 */
export type ApiAuthHooks = {
  /**
   * Supply additional headers per request (e.g. Authorization).
   * Must not log or persist credentials.
   */
  getHeaders?: () =>
    ApiRequestHeaders | Promise<ApiRequestHeaders | undefined> | undefined;
  /**
   * Include browser credentials (cookies) when the IAM contract requires it.
   * Defaults to `"same-origin"` at the fetch call site unless overridden.
   */
  credentials?: RequestCredentials;
  /**
   * Called when a response maps to an authentication error (typically 401).
   * IAM may coordinate refresh or logout here. No automatic redirect is applied.
   */
  onUnauthorized?: (error: unknown) => void | Promise<void>;
  /**
   * Optional CSRF header supplier for cookie-based sessions.
   */
  getCsrfHeaders?: () =>
    ApiRequestHeaders | Promise<ApiRequestHeaders | undefined> | undefined;
};

export type ApiClientConfig = {
  baseUrl: string;
  /** Default timeout in milliseconds. */
  timeoutMs?: number;
  /** Default headers merged into every request. */
  defaultHeaders?: ApiRequestHeaders;
  auth?: ApiAuthHooks;
  /** Optional fetch implementation (tests). */
  fetch?: typeof fetch;
};

export type ApiRequestOptions = {
  method?: HttpMethod;
  path: string;
  query?: QueryParams;
  headers?: ApiRequestHeaders;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  /**
   * When true, skip JSON Content-Type and send `body` as-is (FormData / Blob).
   * Detected automatically for FormData.
   */
  rawBody?: boolean;
};

export type ApiSuccessMeta = {
  status: number;
  headers: Headers;
  ok: true;
};

export type ApiResult<T> = {
  data: T;
  meta: ApiSuccessMeta;
};
