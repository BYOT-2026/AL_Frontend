import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import { createAppApiClient } from "@/lib/api/client";

/**
 * POST /api/v1/auth/logout — CSRF recommended; clears auth cookies server-side.
 * Response `204` with empty body.
 */
export async function logout(): Promise<void> {
  const api = createAppApiClient();
  await api.post<undefined>(AUTH_ENDPOINTS.logout);
}