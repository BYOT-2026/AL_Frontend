import { getPublicEnv, isLocalhostUrl } from "@/config/env";

/**
 * Browser dev against a localhost API uses Next rewrites (same origin) so
 * `lt_csrf` is readable and CSRF headers work. Server / production use the
 * configured absolute API origin.
 */
export function resolveApiBaseUrl(): string {
  const { apiBaseUrl, appEnv } = getPublicEnv();

  if (
    typeof window !== "undefined" &&
    appEnv === "development" &&
    isLocalhostUrl(apiBaseUrl)
  ) {
    return "";
  }

  return apiBaseUrl;
}