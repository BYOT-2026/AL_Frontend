import { describe, expect, it } from "vitest";

import { createApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

describe("userFacingApiMessage", () => {
  it("prefers a specific backend message", () => {
    const error = createApiError({
      category: "authentication",
      status: 401,
      code: "SIGN_IN_FAILED",
      message: "Invalid username or password.",
    });
    expect(userFacingApiMessage(error)).toBe("Invalid username or password.");
  });

  it("shows backend copy for split login failure codes", () => {
    expect(
      userFacingApiMessage(
        createApiError({
          category: "authentication",
          status: 401,
          code: "UNKNOWN_USER",
          message: "Unknown user.",
        })
      )
    ).toBe("Unknown user.");
    expect(
      userFacingApiMessage(
        createApiError({
          category: "authentication",
          status: 401,
          code: "PASSWORD_INCORRECT",
          message: "Password was incorrect.",
        })
      )
    ).toBe("Incorrect Password.");
  });

  it("shows disabled account copy for USER_DISABLED", () => {
    const error = createApiError({
      category: "authentication",
      status: 401,
      code: "USER_DISABLED",
      message: "This account has been disabled.",
    });
    expect(userFacingApiMessage(error)).toBe("This account has been disabled.");
  });

  it("shows invalid credentials for vague sign-in failures", () => {
    const error = createApiError({
      category: "authentication",
      status: 401,
      code: "SIGN_IN_FAILED",
      message: "Sign-in failed.",
    });
    expect(userFacingApiMessage(error)).toBe("Invalid credentials.");
  });

  it("uses code copy when message is the generic HTTP category default", () => {
    const error = createApiError({
      category: "rate_limit",
      status: 429,
      code: "RATE_LIMITED",
      message: "Too many requests. Please wait and try again.",
    });
    expect(userFacingApiMessage(error)).toBe(
      "Too many attempts. Try again later."
    );
  });

  it("uses backend lockout text when the API sends a custom message", () => {
    const error = createApiError({
      category: "rate_limit",
      status: 429,
      code: "RATE_LIMITED",
      message: "Too many failed sign-in attempts. Try again in 15 minutes.",
    });
    expect(userFacingApiMessage(error)).toBe(
      "Too many failed sign-in attempts. Try again in 15 minutes."
    );
  });

  it("falls back for non-API errors", () => {
    expect(userFacingApiMessage(new Error("nope"))).toBe(
      "Something went wrong. Try again."
    );
  });
});