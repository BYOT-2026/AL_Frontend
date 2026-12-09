import {
  ApiError,
  categoryFromStatus,
  createApiError,
  defaultMessageForCategory,
  isApiError,
  isCancelledError,
  normalizeUnknownError,
} from "@/lib/api/errors";

export type { ErrorCategory, NormalizedApiError } from "@/lib/api/errors";

export {
  ApiError,
  categoryFromStatus,
  createApiError,
  defaultMessageForCategory,
  isApiError,
  isCancelledError,
  normalizeUnknownError,
};

/**
 * Classify an arbitrary thrown value into a normalized foundation error.
 */
export function classifyError(error: unknown): ApiError {
  return normalizeUnknownError(error);
}

/**
 * User-facing copy only — strips debugging fields.
 */
export function getUserFacingMessage(error: unknown): string {
  return classifyError(error).message;
}

export function shouldOfferRetry(error: unknown): boolean {
  const normalized = classifyError(error);
  if (normalized.category === "cancelled") return false;
  if (normalized.category === "validation") return false;
  if (normalized.category === "authentication") return false;
  if (normalized.category === "authorization") return false;
  return normalized.retryable;
}
