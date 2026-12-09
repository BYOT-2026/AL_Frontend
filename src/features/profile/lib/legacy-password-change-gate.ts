import { isApiError } from "@/lib/api/errors";

/**
 * Some environments still return PASSWORD_CHANGE_REQUIRED on GET user.
 * Phase 1 ignores `must_change_password`; treat this as non-blocking for My Profile.
 */
export function isLegacyPasswordChangeGateError(error: unknown): boolean {
  if (!isApiError(error)) return false;
  if (error.code === "PASSWORD_CHANGE_REQUIRED") return true;
  const message = error.message.toLowerCase();
  return (
    message.includes("temporary password") ||
    message.includes("must change password")
  );
}