"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { loginWithPassword } from "@/features/auth/api/login";
import { LoginScreen } from "@/features/auth/components/login-screen";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useLoginGeolocationPrompt } from "@/features/auth/hooks/use-login-geolocation-prompt";
import {
  getLoginGeoFields,
  warmLoginGeoFromBrowser,
} from "@/features/auth/lib/geo-login";
import { isApiError } from "@/lib/api/errors";
import { endSignOut } from "@/lib/auth/sign-out-state";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { clearAuthenticatedQueryCache } from "@/lib/query/query-client";
import { POST_LOGIN_ROUTE } from "@/lib/routes/master-routes";

/** Login — POST /api/v1/auth/login, then enter the signed-in shell. */
export function LoginPageClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isBootstrapping } = useAuth();
  const [formError, setFormError] = React.useState<string | undefined>();
  const { locationBlocked, retryEnableLocation, refreshPermission } =
    useLoginGeolocationPrompt();
  const redirectedRef = React.useRef(false);

  React.useEffect(() => {
    warmLoginGeoFromBrowser();
  }, []);

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (!user) {
      redirectedRef.current = false;
      return;
    }
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    router.replace(POST_LOGIN_ROUTE);
  }, [isBootstrapping, router, user]);

  if (isBootstrapping || user) {
    return null;
  }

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
          router.replace(POST_LOGIN_ROUTE);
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
