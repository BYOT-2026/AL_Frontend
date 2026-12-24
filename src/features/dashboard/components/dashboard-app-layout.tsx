"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { ActivityNotificationsDialog } from "@/features/activity/components/activity-notifications-dialog";
import { usePendingActivityNotificationCount } from "@/features/activity/hooks/use-activity-notifications-list";
import { AppSearchCommand } from "@/components/shared/app-search-command";
import { RequireAuth } from "@/features/auth/components/require-auth";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardScreen } from "@/features/dashboard/components/dashboard-screen";
import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";
import {
  UnsavedChangesProvider,
  useGuardedNavigate,
} from "@/features/dashboard/providers/unsaved-changes-provider";
import { resolveAvatarInitials } from "@/features/profile/lib/avatar-display";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";
import { useProfileSession } from "@/features/profile/providers/profile-session-provider";
import { useUserProfile } from "@/features/users/hooks/use-user-profile";
import { splitPersonName } from "@/features/users/types/user-profile.types";
import { setAuthUser } from "@/lib/auth/session";
import { hrefForConfigurationOption } from "@/features/dashboard/lib/configuration-options";
import { signOut } from "@/lib/auth/sign-out";
import { isConfigurationAppRoute } from "@/lib/routes/configuration-routes";
import { useInventoryEventsSubscription } from "@/features/inventory/hooks/use-inventory-events-subscription";
import { useToggleSearchShortcut } from "@/lib/hooks/use-toggle-search-shortcut";
import { resolveAppHeaderTitle } from "@/lib/navigation/resolve-app-header-title";
import {
  masterModuleNavIdForPath,
  OVERVIEW_DASHBOARD_ROUTE,
} from "@/lib/routes/master-routes";

/**
 * Persistent post-login shell — keeps ThemeBackground / rail / header mounted
 * while only the content segment swaps.
 */
export function DashboardAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  return (
    <RequireAuth>
      <DashboardChromeProvider key={user?.id ?? "signed-out"}>
        <UnsavedChangesProvider>
          <DashboardAppLayoutInner>{children}</DashboardAppLayoutInner>
        </UnsavedChangesProvider>
      </DashboardChromeProvider>
    </RequireAuth>
  );
}

function DashboardAppLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  useInventoryEventsSubscription();
  const { user: authUser } = useAuth();
  const profile = useProfileSession();
  const chrome = useDashboardChromeState();
  const userDetailQuery = useUserProfile(authUser?.id);

  /** Login/`/me` often omit `profile_url`; GET user detail has the persisted path. */
  React.useEffect(() => {
    const detail = userDetailQuery.data;
    if (!detail || !authUser || !detail.profileUrl) return;
    if (authUser.profileUrl === detail.profileUrl) return;

    setAuthUser({
      ...authUser,
      login: detail.login,
      name: detail.name,
      phone: detail.phone,
      profileUrl: detail.profileUrl,
    });

    const { firstName, lastName } = splitPersonName(detail.name);
    profile.hydrateFromProfile({
      username: detail.login,
      firstName,
      lastName,
      mobile: detail.phone ?? "",
      avatarUrl: detail.profileUrl,
    });
  }, [authUser, profile.hydrateFromProfile, userDetailQuery.data]);

  const activeNavId = isConfigurationAppRoute(pathname)
    ? "configuration"
    : (masterModuleNavIdForPath(pathname) ??
      (pathname === OVERVIEW_DASHBOARD_ROUTE ||
      pathname.startsWith(`${OVERVIEW_DASHBOARD_ROUTE}/`)
        ? "overview"
        : undefined));

  const tryNavigateTo = useGuardedNavigate();
  const navigate = React.useCallback(
    (href: string) => {
      tryNavigateTo(href);
    },
    [tryNavigateTo]
  );

  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const pendingNotificationCount = usePendingActivityNotificationCount(
    Boolean(authUser)
  );

  useToggleSearchShortcut(() => {
    setSearchOpen((open) => !open);
  });

  const headerTitle = React.useMemo(
    () => resolveAppHeaderTitle(pathname, chrome),
    [pathname, chrome]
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
    <>
      <AppSearchCommand
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onNavigate={navigate}
      />
      <ActivityNotificationsDialog
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
      />
      <DashboardScreen
        headerTitle={headerTitle}
        headerActions={chrome.actions}
        activeNavId={activeNavId}
        onSearch={() => setSearchOpen(true)}
        onNotificationsOpen={() => setNotificationsOpen(true)}
        pendingNotificationCount={pendingNotificationCount}
        username={showAccountIdentity ? profile.username : ""}
        firstName={showAccountIdentity ? profile.firstName : ""}
        lastName={showAccountIdentity ? profile.lastName : ""}
        avatarUrl={
          showAccountIdentity ? resolveProfileImageUrl(profile.avatarUrl) : null
        }
        avatarInitials={avatarInitials}
        onProfile={() => {
          navigate("/profile");
        }}
        onConfigurationSelect={(optionId) => {
          const href = hrefForConfigurationOption(optionId);
          if (href) navigate(href);
        }}
        onNavigate={navigate}
        onSignOut={() => {
          void signOut(queryClient).then(() => {
            window.location.assign("/login");
          });
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </DashboardScreen>
    </>
  );
}
