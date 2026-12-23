import { describe, expect, it } from "vitest";

import {
  categoryFromStatus,
  createApiError,
  extractBackendErrorHints,
  isCancelledError,
  normalizeHttpError,
  normalizeUnknownError,
} from "@/lib/api/errors";
import { redactHeaders, redactRecord } from "@/lib/errors/logging";
import {
  classifyError,
  getUserFacingMessage,
  shouldOfferRetry,
} from "@/lib/errors/classify";

describe("error classification", () => {
  it("maps HTTP statuses", () => {
    expect(categoryFromStatus(401)).toBe("authentication");
    expect(categoryFromStatus(403)).toBe("authorization");
    expect(categoryFromStatus(404)).toBe("not_found");
    expect(categoryFromStatus(409)).toBe("conflict");
    expect(categoryFromStatus(422)).toBe("validation");
    expect(categoryFromStatus(429)).toBe("rate_limit");
    expect(categoryFromStatus(500)).toBe("server");
  });

  it("normalizes HTTP errors with adaptable body hints", () => {
    const error = normalizeHttpError({
      status: 422,
      body: {
        message: "Invalid payload",
        errors: { name: ["Required"] },
        correlationId: "abc",
      },
    });
    expect(error.category).toBe("validation");
    expect(error.fieldErrors).toEqual({ name: ["Required"] });
    expect(error.requestId).toBe("abc");
  });

  it("falls back for unknown errors", () => {
    const error = normalizeUnknownError({ weird: true });
    expect(error.category).toBe("unexpected");
    expect(getUserFacingMessage(error)).toMatch(/unexpected/i);
  });

  it("treats abort as cancelled", () => {
    const abort = new DOMException("Aborted", "AbortError");
    expect(isCancelledError(abort)).toBe(true);
    expect(classifyError(abort).category).toBe("cancelled");
    expect(shouldOfferRetry(abort)).toBe(false);
  });

  it("extracts string bodies", () => {
    expect(extractBackendErrorHints("Nope")).toEqual({ message: "Nope" });
  });

  it("keeps domain error details from the API envelope", () => {
    const error = normalizeHttpError({
      status: 409,
      body: {
        error: {
          code: "INVALID_STATE",
          message: "The return quantity exceeds the eligible stock.",
          details: [{ item_id: "item-1", unallocated_qty: "10.000" }],
          request_id: "req-1",
        },
      },
    });
    expect(error.message).toBe(
      "The return quantity exceeds the eligible stock."
    );
    expect(error.details).toEqual([
      { item_id: "item-1", unallocated_qty: "10.000" },
    ]);
  });

  it("marks server errors retryable by default", () => {
    const error = normalizeHttpError({ status: 503, body: {} });
    expect(error.retryable).toBe(true);
    expect(shouldOfferRetry(error)).toBe(true);
  });
});

describe("sensitive redaction", () => {
  it("redacts sensitive keys and headers", () => {
    expect(
      redactRecord({
        email: "a@b.com",
        password: "secret",
        nested: { refreshToken: "abc", ok: true },
      })
    ).toEqual({
      email: "a@b.com",
      password: "[REDACTED]",
      nested: { refreshToken: "[REDACTED]", ok: true },
    });

    expect(
      redactHeaders({
        Authorization: "Bearer secret",
        "Content-Type": "application/json",
      })
    ).toEqual({
      authorization: "[REDACTED]",
      "content-type": "application/json",
    });
  });

  it("does not expose cause details in toJSON", () => {
    const error = createApiError({
      category: "server",
      message: "Boom",
      cause: { token: "secret" },
      retryable: true,
    });
    expect(error.toJSON()).not.toHaveProperty("cause");
  });
});
