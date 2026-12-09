"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { DashboardScreen } from "@/features/dashboard/components/dashboard-screen";
import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";
import { resolveAvatarInitials } from "@/features/profile/lib/avatar-display";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";
import { useProfileSession } from "@/features/profile/providers/profile-session-provider";
import { signOut } from "@/lib/auth/sign-out";
import { cn } from "@/lib/utils";

/**
 * Persistent post-login shell — keeps ThemeBackground / rail / header mounted
 * while only the content segment swaps (skeleton until the page is ready).
 */
export function DashboardAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardChromeProvider>
      <DashboardAppLayoutInner>{children}</DashboardAppLayoutInner>
    </DashboardChromeProvider>
  );
}

function skeletonVariantForPath(
  path: string | null
): "table" | "form" {
  if (path?.startsWith("/profile")) return "form";
  return "table";
}

function DashboardAppLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useProfileSession();
  const chrome = useDashboardChromeState();
  const [isNavigating, startNavigation] = React.useTransition();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  const activeNavId =
    pathname.startsWith("/users") || pathname.startsWith("/roles")
      ? "configuration"
      : undefined;

  React.useEffect(() => {
    if (!isNavigating) {
      setPendingHref(null);
    }
  }, [isNavigating]);

  const navigate = React.useCallback(
    (href: string) => {
      setPendingHref(href);
      startNavigation(() => {
        router.push(href);
      });
    },
    [router]
  );

  const showAccountIdentity = profile.isHydrated && Boolean(profile.username);
  const avatarInitials = showAccountIdentity
    ? resolveAvatarInitials(
        profile.username,
        profile.firstName,
        profile.lastName
      )
    : "";

  return (
    <DashboardScreen
      headerTitle={chrome.title}
      headerActions={chrome.actions}
      activeNavId={activeNavId}
      username={showAccountIdentity ? profile.username : ""}
      firstName={showAccountIdentity ? profile.firstName : ""}
      lastName={showAccountIdentity ? profile.lastName : ""}
      avatarUrl={
        showAccountIdentity
          ? resolveProfileImageUrl(profile.avatarUrl)
          : null
      }
      avatarInitials={avatarInitials}
      onProfile={() => {
        navigate("/profile");
      }}
      onConfigurationSelect={(optionId) => {
        if (optionId === "users") {
          navigate("/users");
        }
        if (optionId === "roles") {
          navigate("/roles");
        }
      }}
      onSignOut={() => {
        void signOut(queryClient).then(() => {
          navigate("/login");
        });
      }}
    >
      <div className="relative flex min-h-0 flex-1 flex-col">
        {isNavigating ? (
          <div className="bg-background absolute inset-0 z-10 flex flex-col">
            <PageContentSkeleton
              variant={skeletonVariantForPath(pendingHref ?? pathname)}
            />
          </div>
        ) : null}
        <div
          key={pathname}
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            "animate-in fade-in-0 duration-200",
            isNavigating && "pointer-events-none invisible"
          )}
          aria-hidden={isNavigating}
        >
          {children}
        </div>
      </div>
    </DashboardScreen>
  );
}
