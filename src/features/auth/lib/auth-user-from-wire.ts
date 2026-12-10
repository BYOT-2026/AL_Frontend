import {
  authUserDtoSchema,
  normalizeAuthUser,
  type AuthUser,
} from "@/features/auth/types/auth-user.types";
import { createApiError } from "@/lib/api/errors";
import { getAuthUser } from "@/lib/auth/session";

/**
 * Parse login / me / refresh payloads. When `profile_url` is omitted (not null),
 * keep the cached snapshot so refresh does not wipe a saved avatar in sessionStorage.
 */
export function parseAuthUserFromWire(data: unknown): AuthUser {
  const parsed = authUserDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Auth user payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const user = normalizeAuthUser(parsed.data);
  const cached = getAuthUser();
  const wireIncludesProfileUrl =
    typeof data === "object" &&
    data !== null &&
    Object.prototype.hasOwnProperty.call(data, "profile_url");

  if (
    !wireIncludesProfileUrl &&
    cached &&
    cached.id === user.id &&
    cached.profileUrl
  ) {
    return { ...user, profileUrl: cached.profileUrl };
  }

  return user;
}