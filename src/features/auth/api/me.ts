import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import {
  authUserDtoSchema,
  normalizeAuthUser,
  type AuthUser,
} from "@/features/auth/types/auth-user.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { setAuthUser } from "@/lib/auth/session";

/**
 * GET /api/v1/auth/me — current session user (no CSRF).
 */
export async function fetchCurrentUser(): Promise<AuthUser> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(AUTH_ENDPOINTS.me);

  const parsed = authUserDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Session user payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const user = normalizeAuthUser(parsed.data);
  setAuthUser(user);
  return user;
}