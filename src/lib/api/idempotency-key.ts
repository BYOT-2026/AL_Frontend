import { z } from "zod";

const IDEMPOTENCY_KEY_MAX_LENGTH = 120;

/** OpenAPI `idempotency_key` wire validation. */
export const idempotencyKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(IDEMPOTENCY_KEY_MAX_LENGTH);

/**
 * New client idempotency key for one stock write intent.
 * Batch forms store this on each line in React Hook Form state so retries reuse it.
 */
export function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`.slice(
    0,
    IDEMPOTENCY_KEY_MAX_LENGTH
  );
}