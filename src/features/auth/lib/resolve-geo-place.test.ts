import { describe, expect, it, vi } from "vitest";

import {
  formatGeoPlaceFromAddress,
  resolveGeoPlace,
  resolveLoginGeoPlace,
} from "@/features/auth/lib/resolve-geo-place";

describe("formatGeoPlaceFromAddress", () => {
  it("joins locality fields without duplicates", () => {
    expect(
      formatGeoPlaceFromAddress({
        city: "Bengaluru",
        state: "Karnataka",
        country: "India",
      })
    ).toBe("Bengaluru, Karnataka, India");
  });

  it("prefers suburb over city when both are present", () => {
    expect(
      formatGeoPlaceFromAddress({
        suburb: "Kondapur",
        city: "Hyderabad",
        state: "Telangana",
        country: "India",
      })
    ).toBe("Kondapur, Hyderabad, Telangana, India");
  });
});

describe("resolveGeoPlace", () => {
  it("returns undefined when reverse geocode fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(resolveGeoPlace(12.97, 77.59)).resolves.toBeUndefined();
  });
});

describe("resolveLoginGeoPlace", () => {
  it("prefers Nominatim over BigDataCloud for the label", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          address: { city: "Bengaluru", state: "Karnataka", country: "India" },
        }),
      })
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          city: "Karnataka",
          principalSubdivision: "Karnataka",
          countryName: "India",
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      resolveLoginGeoPlace(12.97, 77.59, { bigDataCloudApiKey: "key" })
    ).resolves.toBe("Bengaluru, Karnataka, India");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});