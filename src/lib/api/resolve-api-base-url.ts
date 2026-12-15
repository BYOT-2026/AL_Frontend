import { getPublicEnv, isLocalhostUrl } from "@/config/env";

function usesBrowserDevApiProxy(): boolean {
  if (typeof window === "undefined") return false;
  const { apiBaseUrl, appEnv } = getPublicEnv();
  return appEnv === "development" && isLocalhostUrl(apiBaseUrl);
}

/**
 * Browser dev against a localhost API uses Next rewrites (same origin) so
 * `lt_csrf` is readable and CSRF headers work. Server / production use the
 * configured absolute API origin.
 */
export function resolveApiBaseUrl(): string {
  if (usesBrowserDevApiProxy()) {
    return "";
  }

  return getPublicEnv().apiBaseUrl;
}

/**
 * Enquiry `media_files[].url` and similar fields may return absolute API URLs. In dev proxy
 * mode, rewrite them to same-origin `/api/...` paths so `fetch` and `<img>`
 * send session cookies instead of tripping cross-origin restrictions.
 */
export function normalizeApiAssetUrlForBrowser(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "" || !/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (!usesBrowserDevApiProxy()) {
    return trimmed;
  }

  const { apiBaseUrl } = getPublicEnv();
  try {
    const target = new URL(trimmed);
    const configured = new URL(apiBaseUrl);
    const sameOrigin =
      target.origin === configured.origin ||
      (isLocalhostUrl(target.href) &&
        isLocalhostUrl(apiBaseUrl) &&
        target.port === configured.port);
    if (sameOrigin && target.pathname.startsWith("/api/")) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    // fall through
  }

  return trimmed;
}