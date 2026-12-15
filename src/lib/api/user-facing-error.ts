import {
  defaultMessageForCategory,
  isApiError,
  type ApiError,
} from "@/lib/api/errors";

/** Backend often sends these; prefer clearer code copy on login. */
const VAGUE_SIGN_IN_MESSAGES = new Set([
  "sign-in failed.",
  "sign in failed.",
  "sign-in failed",
  "sign in failed",
]);

/** Login failures where a vague backend message should map to neutral copy. */
const SIGN_IN_FAILURE_CODES = new Set([
  "SIGN_IN_FAILED",
]);

const CODE_MESSAGES: Record<string, string> = {
  UNKNOWN_USER: "Unknown user.",
  PASSWORD_INCORRECT: "Incorrect Password.",
  TOO_MANY_FAILED_REQUESTS:
    "Too many failed requests. Try again after some time.",
  USER_DISABLED: "This account has been disabled.",
  SIGN_IN_FAILED: "Invalid credentials.",
  RATE_LIMITED: "Too many attempts. Try again later.",
  NOT_AUTHENTICATED: "Sign in required.",
  SESSION_REUSED: "This session was already used. Sign in again.",
  NIGHTLY_LOGOUT: "Sign in again for today.",
  PASSWORD_CHANGE_REQUIRED:
    "Change the temporary password before continuing.",
  CSRF_FAILED: "The security token is missing or does not match.",
  PERMISSION_DENIED: "You do not have permission to perform this action.",
  LOGIN_TAKEN: "That login is already in use.",
  DUPLICATE_MASTER: "That name is already in use.",
  ROLE_TAKEN: "That role code already exists.",
  ROLE_DISABLED: "That role is disabled.",
  ROLE_IN_USE: "A user exists with this role; it cannot be disabled.",
  SYSTEM_ROLE_LOCKED: "Built-in system roles cannot be modified.",
  INVALID_ROLE_CODE:
    "Role code must start with a letter (2–50 lowercase letters, digits, or underscores).",
  INVALID_ROLE_NAME: "Role name is required.",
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
  UNSUPPORTED_MEDIA_TYPE:
    "Use a PDF, Word, Excel, image, or text file for requirements.",
  FILE_TOO_LARGE: "The file is larger than 50 MB.",
  EXTRACTION_FAILED:
    "Could not read items from the file. Try another document or contact support.",
  EXTRACTION_NOT_CONFIGURED:
    "Requirement extraction is not configured on the server.",
  ENQUIRY_NOT_DRAFT:
    "This enquiry is no longer a draft. You cannot add lines this way.",
  ENQUIRY_ALREADY_CONVERTED: "This enquiry was already submitted.",
  INVALID_ENQUIRY_ITEM:
    "One or more lines could not be saved. Check item and quantity.",
};

function messageForCode(code: string | undefined): string | undefined {
  if (!code) return undefined;
  return CODE_MESSAGES[code];
}

/** True when the client filled `message` from HTTP category, not the API body. */
function isGenericCategoryMessage(error: ApiError): boolean {
  const trimmed = error.message.trim();
  if (!trimmed) return true;
  return trimmed === defaultMessageForCategory(error.category);
}

/**
 * User-facing copy: backend `error.message` when specific; else stable `error.code`
 * labels (e.g. lockout / rate limit) instead of generic 401/429 defaults.
 */
export function userFacingApiMessage(error: unknown): string {
  if (!isApiError(error)) {
    return "Something went wrong. Try again.";
  }

  const codeMessage = messageForCode(error.code);
  const trimmed = error.message.trim();

  if (error.code === "PASSWORD_INCORRECT" && codeMessage) {
    return codeMessage;
  }
  if (error.code === "SIGN_IN_FAILED") {
    const vague =
      !trimmed || VAGUE_SIGN_IN_MESSAGES.has(trimmed.toLowerCase());
    if (vague && codeMessage) return codeMessage;
    if (trimmed && !isGenericCategoryMessage(error)) return trimmed;
    return codeMessage ?? "Invalid credentials.";
  }

  if (trimmed && !isGenericCategoryMessage(error)) {
    return trimmed;
  }
  if (codeMessage) return codeMessage;
  if (trimmed) return trimmed;
  return "Something went wrong. Try again.";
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