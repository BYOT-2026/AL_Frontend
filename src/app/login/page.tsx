import { LoginPageClient } from "@/features/auth/components/login-page-client";

/** Cookie session bootstrap; opt out of instant-nav segment validation. */
export const instant = false;

export default function LoginPage() {
  return <LoginPageClient />;
}