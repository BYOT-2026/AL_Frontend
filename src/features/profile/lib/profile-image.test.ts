import { afterEach, describe, expect, it, vi } from "vitest";

import { resetPublicEnvCache } from "@/config/env";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";

describe("resolveProfileImageUrl", () => {
  afterEach(() => {
    resetPublicEnvCache();
    vi.unstubAllEnvs();
  });

  it("keeps relative profile_url paths in browser dev (same-origin API proxy)", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    expect(resolveProfileImageUrl("/media/avatars/owner.png")).toBe(
      "/media/avatars/owner.png"
    );
  });

  it("prefixes relative profile_url values with a production API base", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com");
    resetPublicEnvCache();
    expect(resolveProfileImageUrl("/media/avatars/owner.png")).toBe(
      "https://api.example.com/media/avatars/owner.png"
    );
  });

  it("leaves absolute and blob URLs unchanged", () => {
    expect(
      resolveProfileImageUrl("https://cdn.example.com/a.png")
    ).toBe("https://cdn.example.com/a.png");
    expect(resolveProfileImageUrl("blob:http://localhost/x")).toBe(
      "blob:http://localhost/x"
    );
  });
});