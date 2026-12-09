import { resolveGeoPlace } from "@/features/auth/lib/resolve-geo-place";
import type { LoginGeoFields } from "@/features/auth/types/auth-user.types";

const GEO_TIMEOUT_MS = 8_000;
const GEO_PLACE_TIMEOUT_MS = 4_000;

function readBrowserPosition(): Promise<GeolocationPosition | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), GEO_TIMEOUT_MS);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timer);
        resolve(position);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: GEO_TIMEOUT_MS }
    );
  });
}

/**
 * Browser coordinates + reverse-geocoded `geo_place` for POST /auth/login.
 */
export async function getLoginGeoFields(): Promise<LoginGeoFields> {
  const position = await readBrowserPosition();
  if (!position) {
    return { geo_source: "denied" };
  }

  const { latitude, longitude, accuracy } = position.coords;

  let geo_place: string | undefined;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GEO_PLACE_TIMEOUT_MS);
    geo_place = await resolveGeoPlace(latitude, longitude, {
      signal: controller.signal,
    });
    clearTimeout(timer);
  } catch {
    geo_place = undefined;
  }

  return {
    geo_lat: String(latitude),
    geo_lng: String(longitude),
    geo_accuracy_m: String(accuracy),
    geo_place: geo_place ?? "",
    geo_source: "browser",
  };
}