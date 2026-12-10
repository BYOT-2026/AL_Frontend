import { describe, expect, it } from "vitest";

import { formatGeoPlaceFromReverseGeocode } from "@/features/auth/lib/format-geo-place-label";

describe("formatGeoPlaceFromReverseGeocode", () => {
  it("prefers locality over city when both differ from state", () => {
    expect(
      formatGeoPlaceFromReverseGeocode({
        locality: "Koramangala",
        city: "Bengaluru",
        principalSubdivision: "Karnataka",
        countryName: "India",
      })
    ).toBe("Koramangala, Karnataka, India");
  });
});