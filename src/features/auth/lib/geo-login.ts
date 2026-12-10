import { getBigDataCloudApiKey } from "@/features/auth/lib/geo-login-config";
import { resolveLoginGeoPlace } from "@/features/auth/lib/resolve-geo-place";
import { fetchLoginGeoFromIp } from "@/features/auth/lib/resolve-ip-geo";
import type { LoginGeoFields } from "@/features/auth/types/auth-user.types";

const GEO_TIMEOUT_MS = 12_000;
const GEO_PLACE_TIMEOUT_MS = 5_000;

let warmedPosition: GeolocationPosition | null = null;
let warmInFlight = false;

export type LoginGeolocationPermission =
  | "granted"
  | "denied"
  | "prompt"
  | "unsupported";

/** Browser permission state for login audit geolocation (no prompt side effects). */
export async function getLoginGeolocationPermission(): Promise<LoginGeolocationPermission> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return "unsupported";
  }

  const permissions = navigator.permissions;
  if (!permissions?.query) {
    return "prompt";
  }

  try {
    const status = await permissions.query({
      name: "geolocation" as PermissionName,
    });
    if (status.state === "granted") return "granted";
    if (status.state === "denied") return "denied";
    return "prompt";
  } catch {
    return "prompt";
  }
}

/** Re-request a GPS fix after the user enables location in browser settings. */
export function retryWarmLoginGeoFromBrowser(): void {
  warmedPosition = null;
  warmInFlight = false;
  warmLoginGeoFromBrowser();
}

/** Start GPS while the user enters credentials so submit can reuse a fix. */
export function warmLoginGeoFromBrowser(): void {
  if (warmInFlight || warmedPosition) return;
  if (typeof navigator === "undefined" || !navigator.geolocation) return;

  warmInFlight = true;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      warmedPosition = position;
      warmInFlight = false;
    },
    () => {
      warmInFlight = false;
    },
    {
      enableHighAccuracy: true,
      maximumAge: 120_000,
      timeout: GEO_TIMEOUT_MS,
    }
  );
}

function readBrowserPosition(): Promise<GeolocationPosition | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }

  if (warmedPosition) {
    const cached = warmedPosition;
    warmedPosition = null;
    return Promise.resolve(cached);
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
      {
        enableHighAccuracy: true,
        maximumAge: 120_000,
        timeout: GEO_TIMEOUT_MS,
      }
    );
  });
}

/**
 * Login audit geo for POST /auth/login — browser GPS when allowed (best accuracy),
 * else BigDataCloud IP coords when keyed. `geo_place` from OpenStreetMap Nominatim.
 */
export async function getLoginGeoFields(): Promise<LoginGeoFields> {
  const apiKey = getBigDataCloudApiKey();

  const position = await readBrowserPosition();

  if (position) {
    const { latitude, longitude, accuracy } = position.coords;

    let geo_place = "";
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), GEO_PLACE_TIMEOUT_MS);
      geo_place =
        (await resolveLoginGeoPlace(latitude, longitude, {
          signal: controller.signal,
          bigDataCloudApiKey: apiKey,
        })) ?? "";
      clearTimeout(timer);
    } catch {
      geo_place = "";
    }

    return {
      geo_lat: String(latitude),
      geo_lng: String(longitude),
      geo_accuracy_m: String(accuracy),
      geo_place,
      geo_source: "browser",
    };
  }

  if (apiKey) {
    const ipGeo = await fetchLoginGeoFromIp(apiKey);
    if (ipGeo) return ipGeo;
  }

  return { geo_source: "denied" };
}