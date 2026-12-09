import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import {
  authUserDtoSchema,
  normalizeAuthUser,
  toLoginRequestBody,
  type AuthUser,
  type LoginFormCredentials,
} from "@/features/auth/types/auth-user.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { setAuthUser } from "@/lib/auth/session";

/**
 * POST /api/v1/auth/login with credentials and optional `geo_*` audit fields.
 * Persists the returned user snapshot; API auth is cookie-based.
 */
export async function loginWithPassword(
  credentials: LoginFormCredentials,
  geo?: Parameters<typeof toLoginRequestBody>[1]
): Promise<AuthUser> {
  const body = toLoginRequestBody(credentials, geo);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(AUTH_ENDPOINTS.login, body);

  const parsed = authUserDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Login succeeded but the user payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const user = normalizeAuthUser(parsed.data);
  setAuthUser(user);
  return user;
}
