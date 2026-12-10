"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { LoginScreen } from "@/features/auth/components/login-screen";
import { loginWithPassword } from "@/features/auth/api/login";
import { endSignOut } from "@/lib/auth/sign-out-state";
import { clearAuthenticatedQueryCache } from "@/lib/query/query-client";
import { useLoginGeolocationPrompt } from "@/features/auth/hooks/use-login-geolocation-prompt";
import {
  getLoginGeoFields,
  warmLoginGeoFromBrowser,
} from "@/features/auth/lib/geo-login";
import { isApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

/**
 * Login — POST /api/v1/auth/login, then enter the dashboard shell.
 */
export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = React.useState<string | undefined>();
  const { locationBlocked, retryEnableLocation, refreshPermission } =
    useLoginGeolocationPrompt();

  React.useEffect(() => {
    warmLoginGeoFromBrowser();
  }, []);

  return (
    <LoginScreen
      formError={formError}
      locationBlocked={locationBlocked}
      onRetryLocationAccess={retryEnableLocation}
      onSubmitCredentials={async (values) => {
        setFormError(undefined);
        try {
          const geo = await getLoginGeoFields();
          if (geo.geo_source === "denied") {
            await refreshPermission();
          }
          await loginWithPassword(values, geo);
          endSignOut();
          clearAuthenticatedQueryCache(queryClient);
          router.replace("/dashboard");
        } catch (error) {
          setFormError(
            isApiError(error)
              ? userFacingApiMessage(error)
              : "Unable to sign in. Check your credentials and try again."
          );
        }
      }}
    />
  );
}
