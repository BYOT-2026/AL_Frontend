import { afterEach, describe, expect, it, vi } from "vitest";

import { resetPublicEnvCache } from "@/config/env";
import { resolveCatalogSkuImageUrl } from "@/lib/masters/catalog-sku-image-url";

describe("resolveCatalogSkuImageUrl", () => {
  afterEach(() => {
    resetPublicEnvCache();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rewrites absolute API media URLs for browser dev proxy", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    vi.stubGlobal("window", {
      location: { origin: "http://localhost:3000" },
    } as Window);

    expect(
      resolveCatalogSkuImageUrl(
        "http://localhost:8080/api/v1/media/item-photo.png"
      )
    ).toBe("/api/v1/media/item-photo.png");
  });

  it("passes through blob previews", () => {
    expect(resolveCatalogSkuImageUrl("blob:http://localhost/x")).toBe(
      "blob:http://localhost/x"
    );
  });
});