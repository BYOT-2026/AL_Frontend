/**
 * Double-submit CSRF for cookie sessions (arkah-backend).
 * Cookie `lt_csrf` (readable) must match header `X-CSRF-Token` on writes.
 * Login is CSRF-exempt because it issues the cookie.
 */

export const CSRF_COOKIE_NAME = "lt_csrf";
export const CSRF_HEADER_NAME = "X-CSRF-Token";

const CSRF_MIRROR_KEY = "al.auth.csrf";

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

export function clearCsrfMirror(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(CSRF_MIRROR_KEY);
  } catch {
    // ignore
  }
}

/** Persist token when the cookie jar is readable (same-origin proxy / post-login). */
export function syncCsrfFromDocumentCookie(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const token = readCookieValue(document.cookie, CSRF_COOKIE_NAME);
  if (!token) return undefined;
  try {
    sessionStorage.setItem(CSRF_MIRROR_KEY, token);
  } catch {
    // ignore
  }
  return token;
}

function readCsrfMirror(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return sessionStorage.getItem(CSRF_MIRROR_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Current CSRF token — cookie first, then session mirror (cross-port dev fallback). */
export function getCsrfToken(): string | undefined {
  if (typeof document === "undefined") return readCsrfMirror();
  const fromCookie = readCookieValue(document.cookie, CSRF_COOKIE_NAME);
  if (fromCookie) {
    try {
      sessionStorage.setItem(CSRF_MIRROR_KEY, fromCookie);
    } catch {
      // ignore
    }
    return fromCookie;
  }
  return readCsrfMirror();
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
