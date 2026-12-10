import { resolveApiBaseUrl } from "@/lib/api/resolve-api-base-url";
import {
  createApiError,
  defaultMessageForCategory,
  isApiError,
  isCancelledError,
  normalizeHttpError,
  normalizeUnknownError,
} from "@/lib/api/errors";
import type {
  ApiClientConfig,
  ApiRequestOptions,
  ApiResult,
  QueryParams,
} from "@/lib/api/types";
import { runAuthFailureHandler } from "@/lib/auth/auth-failure";
import { isSigningOut } from "@/lib/auth/sign-out-state";
import { getCsrfHeaders } from "@/lib/auth/csrf";
import { redactHeaders, safeDevLog } from "@/lib/errors/logging";

const DEFAULT_TIMEOUT_MS = 30_000;

function joinUrl(baseUrl: string, path: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

/**
 * Serialize query params. Skips null/undefined. Repeats keys for arrays.
 */
export function serializeQueryParams(query?: QueryParams): string {
  if (!query) return "";
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value == null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item == null) continue;
        params.append(key, String(item));
      }
      continue;
    }
    params.append(key, String(value));
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

function mergeHeaders(...parts: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();
  for (const part of parts) {
    if (!part) continue;
    new Headers(part).forEach((value, key) => {
      headers.set(key, value);
    });
  }
  return headers;
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function createTimeoutSignal(
  timeoutMs: number,
  external?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(
      createApiError({
        category: "timeout",
        message: defaultMessageForCategory("timeout"),
        retryable: true,
      })
    );
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort(external?.reason);
  };

  if (external) {
    if (external.aborted) {
      controller.abort(external.reason);
    } else {
      external.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timeoutId);
      external?.removeEventListener("abort", onExternalAbort);
    },
  };
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const contentLength = response.headers.get("content-length");
  if (contentLength === "0") return undefined;

  const contentType = response.headers.get("content-type") ?? "";
  const raw = await response.text();
  if (!raw) return undefined;

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(raw) as unknown;
    } catch (cause) {
      throw createApiError({
        category: "unexpected",
        message: "Failed to parse JSON response",
        status: response.status,
        retryable: false,
        cause,
      });
    }
  }

  // Non-JSON success body — return text. Callers that expect JSON should type carefully.
  return raw;
}

export function createApiClient(config: ApiClientConfig) {
  const timeoutDefault = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchImpl = config.fetch ?? fetch;

  async function request<T>(options: ApiRequestOptions): Promise<ApiResult<T>> {
    const method = options.method ?? "GET";
    const url = `${joinUrl(config.baseUrl, options.path)}${serializeQueryParams(options.query)}`;
    const timeoutMs = options.timeoutMs ?? timeoutDefault;

    let body: BodyInit | undefined;
    let serializedJsonBody = false;
    if (options.body !== undefined && options.body !== null) {
      if (isFormData(options.body) || options.rawBody) {
        body = options.body as BodyInit;
      } else if (typeof options.body === "string") {
        const trimmed = options.body.trim();
        if (
          trimmed.length > 0 &&
          !trimmed.startsWith("{") &&
          !trimmed.startsWith("[")
        ) {
          throw createApiError({
            category: "unexpected",
            message: "API write requests must send a JSON object or array body.",
            retryable: false,
          });
        }
        body = options.body;
        serializedJsonBody =
          trimmed.startsWith("{") || trimmed.startsWith("[");
      } else {
        body = JSON.stringify(options.body);
        serializedJsonBody = true;
      }
    }

    let authRetried = false;

    while (true) {
      const { signal, cleanup } = createTimeoutSignal(timeoutMs, options.signal);

      const authHeaders = config.auth?.getHeaders
        ? await config.auth.getHeaders()
        : undefined;
      const csrfHeaders = config.auth?.getCsrfHeaders
        ? await config.auth.getCsrfHeaders()
        : undefined;

      const headers = mergeHeaders(
        config.defaultHeaders,
        authHeaders,
        csrfHeaders,
        options.headers
      );

      if (body !== undefined) {
        if (isFormData(body) || options.rawBody) {
          headers.delete("Content-Type");
        } else if (serializedJsonBody && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json;charset=UTF-8");
        } else if (typeof body === "string" && !headers.has("Content-Type")) {
          headers.set("Content-Type", "text/plain;charset=UTF-8");
        } else if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json;charset=UTF-8");
        }
      }

      try {
        const response = await fetchImpl(url, {
          method,
          headers,
          body,
          signal,
          credentials: config.auth?.credentials ?? "same-origin",
        });

        const parsedBody = await parseResponseBody(response);

        if (!response.ok) {
          const apiError = normalizeHttpError({
            status: response.status,
            body: parsedBody,
            cause: { status: response.status },
          });

          if (
            apiError.category === "authentication" &&
            config.auth?.onUnauthorized &&
            !authRetried
          ) {
            authRetried = true;
            await config.auth.onUnauthorized(apiError);
            if (isSigningOut()) {
              throw apiError;
            }
            continue;
          }

          throw apiError;
        }

        return {
          data: parsedBody as T,
          meta: {
            status: response.status,
            headers: response.headers,
            ok: true,
          },
        };
      } catch (error) {
        if (isApiError(error)) throw error;

        if (isCancelledError(error) || signal.aborted) {
          const reason = signal.reason;
          if (isApiError(reason) && reason.category === "timeout") {
            throw reason;
          }
          throw createApiError({
            category: "cancelled",
            message: defaultMessageForCategory("cancelled"),
            retryable: false,
            cause: error,
          });
        }

        const normalized = normalizeUnknownError(error);
        safeDevLog("api.request.failed", {
          method,
          path: options.path,
          category: normalized.category,
          status: normalized.status,
          headers: redactHeaders(headers),
        });
        throw normalized;
      } finally {
        cleanup();
      }
    }
  }

  return {
    request,
    get: <T>(
      path: string,
      options?: Omit<ApiRequestOptions, "path" | "method" | "body">
    ) => request<T>({ ...options, path, method: "GET" }),
    post: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "path" | "method" | "body">
    ) => request<T>({ ...options, path, method: "POST", body }),
    put: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "path" | "method" | "body">
    ) => request<T>({ ...options, path, method: "PUT", body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "path" | "method" | "body">
    ) => request<T>({ ...options, path, method: "PATCH", body }),
    delete: <T>(
      path: string,
      options?: Omit<ApiRequestOptions, "path" | "method" | "body">
    ) => request<T>({ ...options, path, method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/**
 * Default app client factory.
 * Cookie session (`lt_access`) + double-submit CSRF (`lt_csrf` → `X-CSRF-Token`).
 */
export function createAppApiClient(
  overrides?: Partial<ApiClientConfig> & { baseUrl?: string }
): ApiClient {
  return createApiClient({
    baseUrl: overrides?.baseUrl ?? resolveApiBaseUrl(),
    timeoutMs: overrides?.timeoutMs,
    defaultHeaders: overrides?.defaultHeaders,
    auth: {
      credentials: "include",
      getCsrfHeaders,
      onUnauthorized: async () => {
        await runAuthFailureHandler();
      },
      ...overrides?.auth,
    },
    fetch: overrides?.fetch,
  });
}

/**
 * Login / refresh / logout — must not wire `onUnauthorized` to refresh again.
 * A 401 on `/auth/refresh` otherwise re-enters the handler and loops forever.
 */
export function createAuthTransportApiClient(
  overrides?: Partial<ApiClientConfig> & { baseUrl?: string }
): ApiClient {
  return createAppApiClient({
    ...overrides,
    auth: {
      ...overrides?.auth,
      onUnauthorized: undefined,
    },
  });
}
