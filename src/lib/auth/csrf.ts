/**
 * Double-submit CSRF for cookie sessions (arkah-backend).
 * Cookie `lt_csrf` (readable) must match header `X-CSRF-Token` on writes.
 * Login is CSRF-exempt because it issues the cookie.
 */

export const CSRF_COOKIE_NAME = "lt_csrf";
export const CSRF_HEADER_NAME = "X-CSRF-Token";

/** Parse a single cookie value from a `document.cookie` string. */
export function readCookieValue(
  cookieHeader: string,
  name: string
): string | undefined {
  if (!cookieHeader || !name) return undefined;
  const parts = cookieHeader.split("; ");
  const prefix = `${name}=`;
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      const raw = part.slice(prefix.length);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return undefined;
}

/** Current CSRF token from the browser cookie jar, if any. */
export function getCsrfToken(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return readCookieValue(document.cookie, CSRF_COOKIE_NAME);
}

/**
 * Headers for the shared API client — omit when no token (e.g. pre-login).
 * Safe methods ignore the header; state-changing `/api` routes require it.
 */
export function getCsrfHeaders(): Record<string, string> | undefined {
  const token = getCsrfToken();
  if (!token) return undefined;
  return { [CSRF_HEADER_NAME]: token };
}
