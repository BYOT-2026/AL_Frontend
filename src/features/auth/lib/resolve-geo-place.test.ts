import { describe, expect, it, vi } from "vitest";

import {
  formatGeoPlaceFromReverseGeocode,
  resolveGeoPlace,
} from "@/features/auth/lib/resolve-geo-place";

describe("formatGeoPlaceFromReverseGeocode", () => {
  it("joins locality fields without duplicates", () => {
    expect(
      formatGeoPlaceFromReverseGeocode({
        locality: "Bengaluru",
        city: "Bengaluru",
        principalSubdivision: "Karnataka",
        countryName: "India",
      })
    ).toBe("Bengaluru, Karnataka, India");
  });
});

describe("resolveGeoPlace", () => {
  it("returns undefined when reverse geocode fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    await expect(resolveGeoPlace(12.97, 77.59)).resolves.toBeUndefined();
  });
});