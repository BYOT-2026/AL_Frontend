import { isApiError, type ApiError } from "@/lib/api/errors";

const CODE_MESSAGES: Record<string, string> = {
  SIGN_IN_FAILED: "Sign-in failed.",
  RATE_LIMITED: "Too many attempts. Try again later.",
  NOT_AUTHENTICATED: "Sign in required.",
  SESSION_REUSED: "This session was already used. Sign in again.",
  NIGHTLY_LOGOUT: "Sign in again for today.",
  PASSWORD_CHANGE_REQUIRED: "Update your password to continue.",
  CSRF_FAILED: "The security token is missing or does not match.",
  PERMISSION_DENIED: "You do not have permission to perform this action.",
  LOGIN_TAKEN: "That login is already in use.",
  ROLE_TAKEN: "That role code already exists.",
  SYSTEM_ROLE_LOCKED: "Built-in system roles cannot be modified.",
  INVALID_ROLE_CODE:
    "Role code must start with a letter (2–50 lowercase letters, digits, or underscores).",
  UNKNOWN_PERMISSION: "One or more permission keys are unknown.",
  INVALID_SUPERIOR: "A role cannot be its own superior.",
  PASSWORD_POLICY: "Password does not meet the policy.",
  PROFILE_IMAGE_INVALID: "Profile image must be JPEG, PNG, or WebP.",
  CANNOT_DISABLE_SELF: "You cannot disable your own account.",
  CANNOT_DELETE_SELF: "You cannot delete your own account.",
  LAST_OWNER: "The company needs at least one active owner.",
  USER_HAS_HISTORY: "This user has history. Disable the user instead.",
  PERMISSION_CONFLICT:
    "A permission cannot be both granted and revoked.",
  STORAGE_NOT_CONFIGURED: "Object storage is not configured.",
  STORAGE_UPLOAD_FAILED: "Could not upload the profile image.",
};

/** Prefer backend `error.message`; fall back to stable `error.code` labels. */
export function userFacingApiMessage(error: unknown): string {
  if (!isApiError(error)) {
    return "Something went wrong. Try again.";
  }
  if (error.message.trim()) return error.message;
  if (error.code && CODE_MESSAGES[error.code]) {
    return CODE_MESSAGES[error.code];
  }
  return error.message || "Something went wrong. Try again.";
}

export function userFacingApiDescription(error: ApiError): string | undefined {
  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    const lines = Object.entries(error.fieldErrors).flatMap(([field, msgs]) => {
      const list = Array.isArray(msgs) ? msgs : [msgs];
      return list.map((msg) => `${field}: ${msg}`);
    });
    return lines.join("\n");
  }
  return error.requestId ? `Request ID: ${error.requestId}` : undefined;
}