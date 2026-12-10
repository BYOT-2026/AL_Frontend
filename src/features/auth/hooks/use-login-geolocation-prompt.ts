"use client";

import * as React from "react";

import {
  getLoginGeolocationPermission,
  retryWarmLoginGeoFromBrowser,
} from "@/features/auth/lib/geo-login";

/**
 * True when the browser has blocked geolocation for this origin — show enable-location UI.
 */
export function useLoginGeolocationPrompt() {
  const [locationBlocked, setLocationBlocked] = React.useState(false);

  const refreshPermission = React.useCallback(async () => {
    const state = await getLoginGeolocationPermission();
    setLocationBlocked(state === "denied");
  }, []);

  React.useEffect(() => {
    void refreshPermission();

    let permissionStatus: PermissionStatus | undefined;
    let onPermissionChange: (() => void) | undefined;
    let disposed = false;

    void (async () => {
      if (typeof navigator === "undefined" || !navigator.permissions?.query) {
        return;
      }
      try {
        permissionStatus = await navigator.permissions.query({
          name: "geolocation" as PermissionName,
        });
        if (disposed) return;
        onPermissionChange = () => {
          void refreshPermission();
        };
        permissionStatus.addEventListener("change", onPermissionChange);
      } catch {
        // Permissions API unavailable for geolocation in this browser.
      }
    })();

    return () => {
      disposed = true;
      if (permissionStatus && onPermissionChange) {
        permissionStatus.removeEventListener("change", onPermissionChange);
      }
    };
  }, [refreshPermission]);

  const retryEnableLocation = React.useCallback(() => {
    retryWarmLoginGeoFromBrowser();
    void refreshPermission();
  }, [refreshPermission]);

  return { locationBlocked, retryEnableLocation, refreshPermission };
}