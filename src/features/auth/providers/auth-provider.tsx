"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { fetchCurrentUser } from "@/features/auth/api/me";
import { refreshSession } from "@/features/auth/api/refresh";
import { isAuthPublicRoute } from "@/features/auth/lib/auth-routes";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { registerAuthFailureHandler } from "@/lib/auth/auth-failure";
import { syncCsrfFromDocumentCookie } from "@/lib/auth/csrf";
import { getAuthUser, subscribeAuthSession } from "@/lib/auth/session";
import { signOut } from "@/lib/auth/sign-out";
import { endSignOut, isSigningOut } from "@/lib/auth/sign-out-state";
import { isApiError } from "@/lib/api/errors";
import {
  hasPermissionKey,
  type PermissionKey,
} from "@/lib/permissions";

type AuthContextValue = {
  user: AuthUser | null;
  isBootstrapping: boolean;
  hasPermission: (key: PermissionKey) => boolean;
  reloadUser: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  /** Always null on first render — sessionStorage is read in bootstrap (SSR-safe). */
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = React.useState(true);

  const applyUser = React.useCallback((next: AuthUser | null) => {
    setUser(next);
  }, []);

  const reloadUser = React.useCallback(async () => {
    const refreshed = await fetchCurrentUser();
    applyUser(refreshed);
  }, [applyUser]);

  const syncMeFromServer = React.useCallback(async () => {
    if (isSigningOut()) return;
    const cached = getAuthUser();
    try {
      const me = await fetchCurrentUser();
      if (!isSigningOut()) {
        applyUser(me);
      }
    } catch (error) {
      if (isApiError(error) && error.category === "authentication") {
        applyUser(cached ?? null);
      }
    }
  }, [applyUser]);

  React.useEffect(() => {
    return subscribeAuthSession(() => {
      applyUser(getAuthUser());
    });
  }, [applyUser]);

  /**
   * Paint shell from sessionStorage and unblock gated screens immediately.
   * `/me` still runs in bootstrap to refresh permissions and session validity.
   */
  React.useLayoutEffect(() => {
    syncCsrfFromDocumentCookie();
    const cached = getAuthUser();
    if (!cached) return;
    applyUser(cached);
    setIsBootstrapping(false);
  }, [applyUser]);

  const previousPathRef = React.useRef(pathname);

  React.useEffect(() => {
    let active = true;

    async function bootstrap() {
      const cached = getAuthUser();
      if (cached) applyUser(cached);

      const routePath =
        typeof window !== "undefined" ? window.location.pathname : pathname;

      if (!isAuthPublicRoute(routePath)) {
        try {
          const me = await fetchCurrentUser();
          if (active && !isSigningOut()) {
            applyUser(me);
          }
        } catch (error) {
          if (
            isApiError(error) &&
            error.category === "authentication" &&
            !cached
          ) {
            if (active) applyUser(null);
          }
        }
      }

      if (active) setIsBootstrapping(false);
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [applyUser]);

  React.useEffect(() => {
    if (isAuthPublicRoute(pathname)) {
      endSignOut();
    }
  }, [pathname]);

  React.useEffect(() => {
    const previous = previousPathRef.current;
    previousPathRef.current = pathname;

    if (isBootstrapping) return;
    if (!isAuthPublicRoute(previous) || isAuthPublicRoute(pathname)) return;

    void syncMeFromServer();
  }, [pathname, isBootstrapping, syncMeFromServer]);

  React.useEffect(() => {
    registerAuthFailureHandler(async () => {
      if (isAuthPublicRoute(pathname)) return;
      const refreshed = await refreshSession();
      if (refreshed) {
        applyUser(refreshed);
        return;
      }
      await signOut(queryClient);
      window.location.assign("/login");
    });
    return () => registerAuthFailureHandler(null);
  }, [applyUser, pathname, queryClient, router]);

  const hasPermission = React.useCallback(
    (key: PermissionKey) =>
      user ? hasPermissionKey(user.permissions, key) : false,
    [user]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isBootstrapping,
      hasPermission,
      reloadUser,
    }),
    [user, isBootstrapping, hasPermission, reloadUser]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const value = React.useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}