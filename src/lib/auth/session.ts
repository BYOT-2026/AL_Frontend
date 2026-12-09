/**
 * Client auth session storage — cookie transport for API calls;
 * user snapshot in sessionStorage for shell chrome.
 *
 * Types live in `src/features/auth/types/auth-user.types.ts` (RULES.md).
 * Not a full AuthProvider (deferred to IAM) — just a snapshot + listeners
 * so Context chrome can stay in sync after login / logout.
 */

import type { AuthUser } from "@/features/auth/types/auth-user.types";

export type { AuthUser };

const AUTH_USER_KEY = "al.auth.user";

type AuthSessionListener = () => void;

const listeners = new Set<AuthSessionListener>();

function notifyAuthSessionListeners() {
  listeners.forEach((listener) => {
    listener();
  });
}

/** Subscribe to setAuthUser / clearAuthSession (client chrome sync). */
export function subscribeAuthSession(listener: AuthSessionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuthUser(user: AuthUser): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  notifyAuthSessionListeners();
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // ignore storage failures on sign-out
  }
  notifyAuthSessionListeners();
}

/** @deprecated Prefer clearAuthSession */
export function clearAccessToken(): void {
  clearAuthSession();
}
