import { getPublicEnv, isLocalhostUrl } from "@/config/env";
import {
  normalizeApiAssetUrlForBrowser,
  resolveApiBaseUrl,
} from "@/lib/api/resolve-api-base-url";

export const ASSET_PROXY_PATH = "/api/asset-proxy";

function configuredSupabaseHostname(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host === "127.0.0.1" || host === "::1") return true;
  if (host.startsWith("10.")) return true;
  if (host.startsWith("192.168.")) return true;
  const match = /^172\.(\d+)\./.exec(host);
  if (match) {
    const second = Number(match[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function isAllowedUpstreamMediaHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (isPrivateOrLocalHostname(host)) return false;

  if (host.endsWith(".supabase.co") || host === "supabase.co") return true;

  const supabaseHost = configuredSupabaseHostname();
  if (supabaseHost && host === supabaseHost) return true;

  if (host === "storage.test" && process.env.NODE_ENV !== "production") {
    return true;
  }

  return false;
}

export function parseAllowedUpstreamMediaUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (!isAllowedUpstreamMediaHost(parsed.hostname)) return null;
  return parsed;
}

/** True when the browser must use the same-origin asset proxy (CORS / cookies). */
export function shouldProxyMediaUrlForBrowser(resolvedUrl: string): boolean {
  if (typeof window === "undefined") return false;
  const trimmed = resolvedUrl.trim();
  if (trimmed === "" || trimmed.startsWith(`${ASSET_PROXY_PATH}?`)) return false;
  if (!/^https?:\/\//i.test(trimmed)) return false;

  try {
    const target = new URL(trimmed);
    if (target.origin === window.location.origin) return false;

    const { apiBaseUrl } = getPublicEnv();
    if (isLocalhostUrl(apiBaseUrl)) {
      try {
        if (target.origin === new URL(apiBaseUrl).origin) return false;
      } catch {
        // ignore
      }
    }

    return isAllowedUpstreamMediaHost(target.hostname);
  } catch {
    return false;
  }
}

export function wrapMediaUrlForBrowserProxy(resolvedUrl: string): string {
  if (!shouldProxyMediaUrlForBrowser(resolvedUrl)) return resolvedUrl;
  return `${ASSET_PROXY_PATH}?url=${encodeURIComponent(resolvedUrl)}`;
}

/** After API-base normalization, optionally wrap Supabase (etc.) for browser fetch. */
export function resolveEnquiryMediaHref(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "") return "";

  let resolved: string;
  if (/^https?:\/\//i.test(trimmed)) {
    resolved = normalizeApiAssetUrlForBrowser(trimmed);
  } else {
    const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    const base = resolveApiBaseUrl().replace(/\/+$/, "");
    resolved = base === "" ? path : `${base}${path}`;
  }

  return wrapMediaUrlForBrowserProxy(resolved);
}