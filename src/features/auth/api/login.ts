import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import { parseAuthUserFromWire } from "@/features/auth/lib/auth-user-from-wire";
import {
  toLoginRequestBody,
  type AuthUser,
  type LoginFormCredentials,
} from "@/features/auth/types/auth-user.types";
import { createAuthTransportApiClient } from "@/lib/api/client";
import { syncCsrfFromDocumentCookie } from "@/lib/auth/csrf";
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
  const api = createAuthTransportApiClient();
  const { data } = await api.post<unknown>(AUTH_ENDPOINTS.login, body);

  const user = parseAuthUserFromWire(data);
  setAuthUser(user);
  syncCsrfFromDocumentCookie();
  return user;
}
