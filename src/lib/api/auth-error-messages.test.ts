import { describe, expect, it } from "vitest";

import { createApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

/**
 * Auth codes from backend docs/api/access-management.md — UI must show stable copy.
 */
const AUTH_LOGIN_CODES = [
  { code: "UNKNOWN_USER", message: "Unknown user." },
  { code: "PASSWORD_INCORRECT", message: "Password was incorrect." },
  {
    code: "TOO_MANY_FAILED_REQUESTS",
    message: "Too many failed requests. Try again after some time.",
  },
  {
    code: "USER_DISABLED",
    message: "This account has been disabled.",
  },
  { code: "SIGN_IN_FAILED", message: "Sign-in failed." },
  { code: "RATE_LIMITED", message: "Too many sign-in attempts. Try again later." },
] as const;

const AUTH_SESSION_CODES = [
  { code: "NOT_AUTHENTICATED", message: "Sign in required." },
  {
    code: "SESSION_REUSED",
    message: "This session was already used. Sign in again.",
  },
  { code: "NIGHTLY_LOGOUT", message: "Sign in again for today." },
  {
    code: "PASSWORD_CHANGE_REQUIRED",
    message: "Change the temporary password before continuing.",
  },
  { code: "CSRF_FAILED", message: "The security token is missing or does not match." },
] as const;

describe("auth error user-facing messages", () => {
  it.each(AUTH_LOGIN_CODES)(
    "maps login code $code",
    ({ code, message }) => {
      const error = createApiError({
        category: "authentication",
        status: 401,
        code,
        message,
      });
      const copy = userFacingApiMessage(error);
      expect(copy.length).toBeGreaterThan(0);
      if (code === "PASSWORD_INCORRECT") {
        expect(copy).toBe("Incorrect Password.");
        return;
      }
      if (code === "SIGN_IN_FAILED") {
        expect(copy).toBe("Invalid credentials.");
        return;
      }
      expect(copy).toBe(message);
    }
  );

  it.each(AUTH_SESSION_CODES)(
    "maps session code $code",
    ({ code, message }) => {
      const error = createApiError({
        category: "authentication",
        status: 401,
        code,
        message,
      });
      expect(userFacingApiMessage(error)).toBe(message);
    }
  );
});