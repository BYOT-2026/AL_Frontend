"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { LoginScreen } from "@/features/auth/components/login-screen";
import { loginWithPassword } from "@/features/auth/api/login";
import { getLoginGeoFields } from "@/features/auth/lib/geo-login";
import { isApiError } from "@/lib/api/errors";

/**
 * Login — POST /api/v1/auth/login, then enter the dashboard shell.
 */
export default function LoginPage() {
  const router = useRouter();
  const [formError, setFormError] = React.useState<string | undefined>();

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
              ? error.message
              : "Unable to sign in. Check your credentials and try again."
          );
        }
      }}
    />
  );
}
