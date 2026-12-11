import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { getAuthUser } from "@/lib/auth/session";

/** Client-only session snapshot for the first `useState` paint (avoids auth flash on remount). */
export function readInitialAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  return getAuthUser();
}