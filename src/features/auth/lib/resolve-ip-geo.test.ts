import { describe, expect, it } from "vitest";

import { formatGeoPlaceFromReverseGeocode } from "@/features/auth/lib/format-geo-place-label";
import { loginGeoFieldsFromIpGeolocation } from "@/features/auth/lib/resolve-ip-geo";

describe("formatGeoPlaceFromReverseGeocode", () => {
  it("joins locality, city, state, and country", () => {
    expect(
      formatGeoPlaceFromReverseGeocode({
        city: "Bengaluru",
        principalSubdivision: "Karnataka",
        countryName: "India",
      })
    ).toBe("Bengaluru, Karnataka, India");
  });

  it("does not use state as the city when the API repeats it", () => {
    expect(
      formatGeoPlaceFromReverseGeocode({
        city: "Karnataka",
        principalSubdivision: "Karnataka",
        countryName: "India",
      })
    ).toBe("Karnataka, India");
  });
});

describe("loginGeoFieldsFromIpGeolocation", () => {
  it("maps API payload to login geo fields", () => {
    expect(
      loginGeoFieldsFromIpGeolocation({
        latitude: 12.97,
        longitude: 77.59,
        accuracyRadius: 200,
        city: "Bengaluru",
        principalSubdivision: "Karnataka",
        countryName: "India",
      })
    ).toEqual({
      geo_lat: "12.97",
      geo_lng: "77.59",
      geo_accuracy_m: "200",
      geo_place: "Bengaluru, Karnataka, India",
      geo_source: "ip",
    });
  });

  it("returns null when coordinates are missing", () => {
    expect(loginGeoFieldsFromIpGeolocation({ city: "Bengaluru" })).toBeNull();
  });
});