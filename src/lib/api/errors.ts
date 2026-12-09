/**
 * Normalized API / application errors.
 * Backend error envelope is not finalized — parsers are intentionally adaptable.
 */

export type ErrorCategory =
  | "network"
  | "timeout"
  | "cancelled"
  | "validation"
  | "authentication"
  | "authorization"
  | "not_found"
  | "conflict"
  | "rate_limit"
  | "server"
  | "unexpected";

export type FieldErrors = Record<string, string[] | string>;

export type NormalizedApiError = {
  category: ErrorCategory;
  message: string;
  status?: number;
  code?: string;
  fieldErrors?: FieldErrors;
  requestId?: string;
  retryable: boolean;
  /** Original cause for debugging — never render directly to end users. */
  cause?: unknown;
};

export class ApiError extends Error {
  readonly category: ErrorCategory;
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: FieldErrors;
  readonly requestId?: string;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(init: NormalizedApiError) {
    super(init.message);
    this.name = "ApiError";
    this.category = init.category;
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors;
    this.requestId = init.requestId;
    this.retryable = init.retryable;
    this.cause = init.cause;
  }

  toJSON(): NormalizedApiError {
    return {
      category: this.category,
      message: this.message,
      status: this.status,
      code: this.code,
      fieldErrors: this.fieldErrors,
      requestId: this.requestId,
      retryable: this.retryable,
    };
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function isCancelledError(value: unknown): boolean {
  if (isApiError(value) && value.category === "cancelled") return true;
  if (value instanceof DOMException && value.name === "AbortError") return true;
  if (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    (value as { name: string }).name === "AbortError"
  ) {
    return true;
  }
  return false;
}

/** Map HTTP status codes to foundation error categories (generic conventions). */
export function categoryFromStatus(status: number): ErrorCategory {
  if (status === 400 || status === 422) return "validation";
  if (status === 401) return "authentication";
  if (status === 403) return "authorization";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limit";
  if (status >= 500) return "server";
  if (status >= 400) return "unexpected";
  return "unexpected";
}

export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

const DEFAULT_MESSAGES: Record<ErrorCategory, string> = {
  network: "Unable to reach the server. Check your connection and try again.",
  timeout: "The request timed out. Please try again.",
  cancelled: "The request was cancelled.",
  validation: "Some of the provided information is invalid.",
  authentication: "You need to sign in to continue.",
  authorization: "You do not have permission to perform this action.",
  not_found: "The requested resource was not found.",
  conflict: "This action conflicts with the current state of the resource.",
  rate_limit: "Too many requests. Please wait and try again.",
  server: "Something went wrong on the server. Please try again later.",
  unexpected: "An unexpected error occurred.",
};

export function defaultMessageForCategory(category: ErrorCategory): string {
  return DEFAULT_MESSAGES[category];
}

type LooseBackendErrorBody = {
  message?: unknown;
  error?: unknown;
  code?: unknown;
  errorCode?: unknown;
  errors?: unknown;
  fieldErrors?: unknown;
  fields?: unknown;
  requestId?: unknown;
  correlationId?: unknown;
  retryable?: unknown;
};

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function normalizeFieldErrors(value: unknown): FieldErrors | undefined {
  if (!value || typeof value !== "object") return undefined;

  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return undefined;

  const fieldErrors: FieldErrors = {};
  for (const [key, raw] of entries) {
    if (typeof raw === "string" && raw.trim()) {
      fieldErrors[key] = raw.trim();
      continue;
    }
    if (Array.isArray(raw)) {
      const messages = raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
      if (messages.length > 0) fieldErrors[key] = messages;
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

/**
 * Adaptable body parser — tolerates common backend shapes without assuming a contract.
 */
export function extractBackendErrorHints(
  body: unknown
): Partial<NormalizedApiError> {
  if (body == null) return {};

  if (typeof body === "string") {
    const message = body.trim();
    return message ? { message } : {};
  }

  if (typeof body !== "object") return {};

  const record = body as LooseBackendErrorBody;
  const message =
    asString(record.message) ??
    (typeof record.error === "string" ? asString(record.error) : undefined);

  return {
    message,
    code: asString(record.code) ?? asString(record.errorCode),
    fieldErrors:
      normalizeFieldErrors(record.fieldErrors) ??
      normalizeFieldErrors(record.errors) ??
      normalizeFieldErrors(record.fields),
    requestId: asString(record.requestId) ?? asString(record.correlationId),
    retryable:
      typeof record.retryable === "boolean" ? record.retryable : undefined,
  };
}

export function createApiError(
  partial: Partial<NormalizedApiError> &
    Pick<NormalizedApiError, "category" | "message">
): ApiError {
  return new ApiError({
    retryable: false,
    ...partial,
  });
}

export function normalizeHttpError(input: {
  status: number;
  body?: unknown;
  cause?: unknown;
  fallbackMessage?: string;
}): ApiError {
  const category = categoryFromStatus(input.status);
  const hints = extractBackendErrorHints(input.body);
  const retryable =
    hints.retryable ??
    (category === "rate_limit" || category === "server"
      ? isRetryableStatus(input.status)
      : false);

  return createApiError({
    category,
    status: input.status,
    message:
      hints.message ??
      input.fallbackMessage ??
      defaultMessageForCategory(category),
    code: hints.code,
    fieldErrors: hints.fieldErrors,
    requestId: hints.requestId,
    retryable,
    cause: input.cause,
  });
}

export function normalizeUnknownError(error: unknown): ApiError {
  if (isApiError(error)) return error;
  if (isCancelledError(error)) {
    return createApiError({
      category: "cancelled",
      message: defaultMessageForCategory("cancelled"),
      retryable: false,
      cause: error,
    });
  }
  if (error instanceof TypeError) {
    return createApiError({
      category: "network",
      message: defaultMessageForCategory("network"),
      retryable: true,
      cause: error,
    });
  }
  if (error instanceof Error && error.message) {
    return createApiError({
      category: "unexpected",
      message: defaultMessageForCategory("unexpected"),
      retryable: false,
      cause: error,
    });
  }
  return createApiError({
    category: "unexpected",
    message: defaultMessageForCategory("unexpected"),
    retryable: false,
    cause: error,
  });
}
