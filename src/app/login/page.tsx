"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { LoginScreen } from "@/features/auth/components/login-screen";
import { loginWithPassword } from "@/features/auth/api/login";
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
  const [formError, setFormError] = React.useState<string | undefined>();

  React.useEffect(() => {
    warmLoginGeoFromBrowser();
  }, []);

  return (
    <LoginScreen
      formError={formError}
      onSubmitCredentials={async (values) => {
        setFormError(undefined);
        try {
          const geo = await getLoginGeoFields();
          await loginWithPassword(values, geo);
          router.push("/dashboard");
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
