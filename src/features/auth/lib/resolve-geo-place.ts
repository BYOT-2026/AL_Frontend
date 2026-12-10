import { getPublicEnv } from "@/config/env";
import {
  formatGeoPlaceFromAddress,
  type NominatimAddress,
} from "@/features/auth/lib/format-nominatim-address";
import { formatGeoPlaceFromReverseGeocode } from "@/features/auth/lib/format-geo-place-label";

export { formatGeoPlaceFromAddress, type NominatimAddress };

const BDC_REVERSE_GEO_URL =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";

const NOMINATIM_REVERSE_URL =
  "https://nominatim.openstreetmap.org/reverse";

type NominatimReverseResponse = {
  display_name?: string;
  address?: NominatimAddress;
};

function buildNominatimReverseUrl(
  latitude: number,
  longitude: number
): URL {
  const useSameOriginProxy = typeof window !== "undefined";
  const url = useSameOriginProxy
    ? new URL("/api/geocode/reverse", window.location.origin)
  : new URL(NOMINATIM_REVERSE_URL);

  url.searchParams.set("lat", String(latitude));
  url.searchParams.set("lon", String(longitude));

  if (!useSameOriginProxy) {
    url.searchParams.set("format", "json");
    url.searchParams.set("zoom", "18");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("accept-language", "en");
  }

  return url;
}

/**
 * Human-readable `geo_place` from lat/lng via OpenStreetMap Nominatim (no API key).
 */
export async function resolveGeoPlace(
  latitude: number,
  longitude: number,
  options?: { signal?: AbortSignal }
): Promise<string | undefined> {
  const url = buildNominatimReverseUrl(latitude, longitude);
  const { appName } = getPublicEnv();

  const response = await fetch(url.toString(), {
    method: "GET",
    signal: options?.signal,
    headers: {
      Accept: "application/json",
      ...(typeof window === "undefined"
        ? { "User-Agent": `${appName}/1.0 (login audit)` }
        : {}),
    },
  });
  if (!response.ok) return undefined;

  const data = (await response.json()) as NominatimReverseResponse;
  return (
    formatGeoPlaceFromAddress(data.address) ??
    (data.display_name?.trim() ? data.display_name.trim() : undefined)
  );
}

type BigDataCloudReverseResponse = {
  locality?: string;
  city?: string;
  principalSubdivision?: string;
  countryName?: string;
};

/**
 * Finer `geo_place` from coordinates (BigDataCloud reverse geocode client).
 */
export async function resolveGeoPlaceWithBigDataCloud(
  latitude: number,
  longitude: number,
  apiKey: string,
  options?: { signal?: AbortSignal }
): Promise<string | undefined> {
  const url = new URL(BDC_REVERSE_GEO_URL);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("localityLanguage", "en");
  url.searchParams.set("key", apiKey);

  const response = await fetch(url.toString(), {
    method: "GET",
    signal: options?.signal,
    headers: {
      Accept: "application/json",
      "x-bdc-key": apiKey,
    },
  });
  if (!response.ok) return undefined;

  const data = (await response.json()) as BigDataCloudReverseResponse;
  return formatGeoPlaceFromReverseGeocode(data);
}

/**
 * Login audit `geo_place` — OpenStreetMap Nominatim first, then BigDataCloud reverse.
 */
export async function resolveLoginGeoPlace(
  latitude: number,
  longitude: number,
  options?: { signal?: AbortSignal; bigDataCloudApiKey?: string }
): Promise<string | undefined> {
  try {
    const fromOsm = await resolveGeoPlace(latitude, longitude, options);
    if (fromOsm) return fromOsm;
  } catch {
    // Nominatim failed — try fallback below.
  }

  const apiKey = options?.bigDataCloudApiKey;
  if (apiKey) {
    return resolveGeoPlaceWithBigDataCloud(
      latitude,
      longitude,
      apiKey,
      options
    );
  }

  return undefined;
}

export { formatGeoPlaceFromReverseGeocode } from "@/features/auth/lib/format-geo-place-label";