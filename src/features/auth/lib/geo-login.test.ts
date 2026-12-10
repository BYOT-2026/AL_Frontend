import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getLoginGeoFields,
  getLoginGeolocationPermission,
} from "@/features/auth/lib/geo-login";

describe("getLoginGeolocationPermission", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns unsupported when geolocation is missing", async () => {
    vi.stubGlobal("navigator", {});
    await expect(getLoginGeolocationPermission()).resolves.toBe("unsupported");
  });

  it("maps Permissions API state", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {},
      permissions: {
        query: vi.fn().mockResolvedValue({ state: "denied" }),
      },
    });
    await expect(getLoginGeolocationPermission()).resolves.toBe("denied");
  });
});

describe("getLoginGeoFields", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("uses BigDataCloud IP geolocation when an API key is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_BIGDATACLOUD_API_KEY", "test-bdc-key");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            latitude: 12.97,
            longitude: 77.59,
            accuracyRadius: 200,
            principalSubdivision: "Karnataka",
            countryName: "India",
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            address: {
              suburb: "Koramangala",
              state: "Karnataka",
              country: "India",
            },
          }),
        })
    );
    vi.stubGlobal("navigator", { geolocation: undefined });

    await expect(getLoginGeoFields()).resolves.toEqual({
      geo_lat: "12.97",
      geo_lng: "77.59",
      geo_accuracy_m: "200",
      geo_place: "Koramangala, Karnataka, India",
      geo_source: "ip",
    });
  });

  it("returns denied when geolocation is unavailable", async () => {
    vi.stubGlobal("navigator", { geolocation: undefined });
    await expect(getLoginGeoFields()).resolves.toEqual({ geo_source: "denied" });
  });

  it("maps browser coordinates and place for login audit", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: (success: PositionCallback) => {
          success({
            coords: {
              latitude: 12.9716,
              longitude: 77.5946,
              accuracy: 42,
            },
          } as GeolocationPosition);
        },
      },
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          address: {
            city: "Bengaluru",
            state: "Karnataka",
            country: "India",
          },
        }),
      })
    );

    await expect(getLoginGeoFields()).resolves.toEqual({
      geo_lat: "12.9716",
      geo_lng: "77.5946",
      geo_accuracy_m: "42",
      geo_place: "Bengaluru, Karnataka, India",
      geo_source: "browser",
    });
  });
});