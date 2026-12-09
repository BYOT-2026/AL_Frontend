import { afterEach, describe, expect, it, vi } from "vitest";

import { resetPublicEnvCache } from "@/config/env";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";

describe("resolveProfileImageUrl", () => {
  afterEach(() => {
    resetPublicEnvCache();
    vi.unstubAllEnvs();
  });

  it("prefixes relative profile_url values with the API base", () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    expect(resolveProfileImageUrl("/media/avatars/owner.png")).toBe(
      "http://localhost:8080/media/avatars/owner.png"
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