import { formatGeoPlaceFromReverseGeocode } from "@/features/auth/lib/format-geo-place-label";
import { resolveLoginGeoPlace } from "@/features/auth/lib/resolve-geo-place";
import type { LoginGeoFields } from "@/features/auth/types/auth-user.types";

const IP_GEO_URL = "https://api.bigdatacloud.net/data/ip-geolocation-client";
const IP_GEO_TIMEOUT_MS = 4_000;
const GEO_PLACE_TIMEOUT_MS = 4_000;

export type BigDataCloudIpGeolocation = {
  latitude?: number;
  longitude?: number;
  accuracyRadius?: number;
  locality?: string;
  city?: string;
  principalSubdivision?: string;
  countryName?: string;
};

export function loginGeoFieldsFromIpGeolocation(
  data: BigDataCloudIpGeolocation
): LoginGeoFields | null {
  const { latitude, longitude } = data;
  if (latitude == null || longitude == null) {
    return null;
  }

  return {
    geo_lat: String(latitude),
    geo_lng: String(longitude),
    geo_accuracy_m:
      data.accuracyRadius != null ? String(data.accuracyRadius) : "",
    geo_place: formatGeoPlaceFromReverseGeocode(data) ?? "",
    geo_source: "ip",
  };
}

/**
 * Resolve login audit geo from the caller's public IP (BigDataCloud client endpoint).
 */
export async function fetchLoginGeoFromIp(
  apiKey: string
): Promise<LoginGeoFields | null> {
  const ipController = new AbortController();
  const ipTimer = setTimeout(() => ipController.abort(), IP_GEO_TIMEOUT_MS);

  try {
    const url = new URL(IP_GEO_URL);
    url.searchParams.set("key", apiKey);

    const response = await fetch(url.toString(), {
      method: "GET",
      signal: ipController.signal,
      headers: {
        Accept: "application/json",
        "x-bdc-key": apiKey,
      },
    });

    if (!response.ok) return null;

    const data = (await response.json()) as BigDataCloudIpGeolocation;
    const fields = loginGeoFieldsFromIpGeolocation(data);
    if (!fields) return null;

    const placeController = new AbortController();
    const placeTimer = setTimeout(
      () => placeController.abort(),
      GEO_PLACE_TIMEOUT_MS
    );

    try {
      const enrichedPlace = await resolveLoginGeoPlace(
        data.latitude!,
        data.longitude!,
        { signal: placeController.signal, bigDataCloudApiKey: apiKey }
      );
      if (enrichedPlace) {
        return { ...fields, geo_place: enrichedPlace };
      }
    } finally {
      clearTimeout(placeTimer);
    }

    return fields;
  } catch {
    return null;
  } finally {
    clearTimeout(ipTimer);
  }
}