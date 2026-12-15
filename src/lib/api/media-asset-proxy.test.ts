import { afterEach, describe, expect, it, vi } from "vitest";

import { resetPublicEnvCache } from "@/config/env";
import {
  isAllowedUpstreamMediaHost,
  parseAllowedUpstreamMediaUrl,
  resolveEnquiryMediaHref,
  shouldProxyMediaUrlForBrowser,
} from "@/lib/api/media-asset-proxy";

describe("isAllowedUpstreamMediaHost", () => {
  it("allows Supabase storage hosts", () => {
    expect(isAllowedUpstreamMediaHost("abcdef.supabase.co")).toBe(true);
  });

  it("blocks localhost and private networks", () => {
    expect(isAllowedUpstreamMediaHost("localhost")).toBe(false);
    expect(isAllowedUpstreamMediaHost("127.0.0.1")).toBe(false);
    expect(isAllowedUpstreamMediaHost("10.0.0.5")).toBe(false);
  });
});

describe("resolveEnquiryMediaHref", () => {
  afterEach(() => {
    resetPublicEnvCache();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rewrites localhost API media to same-origin paths in dev", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    vi.stubGlobal("window", { location: { origin: "http://localhost:3000" } });

    expect(
      resolveEnquiryMediaHref(
        "http://localhost:8080/api/v1/media/8058f50225cd4fd5.xlsx"
      )
    ).toBe("/api/v1/media/8058f50225cd4fd5.xlsx");
  });

  it("wraps Supabase public URLs in the asset proxy", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    vi.stubGlobal("window", { location: { origin: "http://localhost:3000" } });

    const upstream =
      "https://project.supabase.co/storage/v1/object/public/bucket/enquiry-media/co/e1/file.xlsx";
    expect(parseAllowedUpstreamMediaUrl(upstream)?.hostname).toBe(
      "project.supabase.co"
    );
    expect(shouldProxyMediaUrlForBrowser(upstream)).toBe(true);
    expect(resolveEnquiryMediaHref(upstream)).toBe(
      `/api/asset-proxy?url=${encodeURIComponent(upstream)}`
    );
  });
});