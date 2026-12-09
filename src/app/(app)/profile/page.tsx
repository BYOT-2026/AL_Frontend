"use client";

import * as React from "react";
import { toast } from "sonner";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { changePassword } from "@/features/auth/api/change-password";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import {
  PROFILE_FORM_ID,
  ProfileScreen,
  type ProfileFormValues,
} from "@/features/profile/components/profile-screen";
import {
  useProfileSession,
  type ProfileSessionValue,
} from "@/features/profile/providers/profile-session-provider";
import { updateUserById } from "@/features/users/api/update-user";
import { useUserProfile } from "@/features/users/hooks/use-user-profile";
import { isLegacyPasswordChangeGateError } from "@/features/profile/lib/legacy-password-change-gate";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";
import {
  joinPersonName,
  splitPersonName,
  type UserProfile,
  type UserProfileUpdateRequest,
} from "@/features/users/types/user-profile.types";
import { isApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { getAuthUser, setAuthUser } from "@/lib/auth/session";

function applyUserProfileToSession(
  profile: ProfileSessionValue,
  user: UserProfile
) {
  const { firstName, lastName } = splitPersonName(user.name);
  profile.hydrateFromProfile({
    username: user.login,
    firstName,
    lastName,
    mobile: user.phone ?? "",
    avatarUrl: user.profileUrl,
  });

  const current = getAuthUser();
  if (!current) return;
  setAuthUser({
    ...current,
    login: user.login,
    name: user.name,
    phone: user.phone,
    profileUrl: user.profileUrl,
    role: user.role,
    status: user.status,
  });
}

/**
 * My Profile — loads GET /api/v1/users/{user_id}; Save → PATCH same path.
 */
export default function ProfilePage() {
  const profile = useProfileSession();
  /** Null until mount — reading sessionStorage in render breaks SSR hydration. */
  const [authUser, setAuthUserState] = React.useState<AuthUser | null>(null);
  const [sessionReady, setSessionReady] = React.useState(false);

  React.useEffect(() => {
    setAuthUserState(getAuthUser());
    setSessionReady(true);
  }, []);

  const userId = authUser?.id ?? null;
  const userQuery = useUserProfile(sessionReady ? userId : null);
  const [saveDisabled, setSaveDisabled] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);

  const sessionProfileFallback =
    Boolean(authUser) &&
    userQuery.isFetched &&
    !userQuery.data &&
    userQuery.isError &&
    isLegacyPasswordChangeGateError(userQuery.error);

  const headerTitle = React.useMemo(
    () => (
      <span className="inline-flex items-center gap-2">
        <span>Profile</span>
        {isDirty ? (
          <StatusBadge status="Not saved" tone="warning" compact />
        ) : (
          <StatusBadge status="Saved" tone="success" compact />
        )}
      </span>
    ),
    [isDirty]
  );

  const headerActions = React.useMemo(
    () => (
      <Button
        type="submit"
        form={PROFILE_FORM_ID}
        variant="saveSubmit"
        size="sm"
        disabled={
          !isDirty ||
          saveDisabled ||
          !sessionReady ||
          (userQuery.isPending && !userQuery.data) ||
          (userQuery.isError && !sessionProfileFallback)
        }
      >
        Save
      </Button>
    ),
    [
      isDirty,
      saveDisabled,
      sessionProfileFallback,
      sessionReady,
      userQuery.data,
      userQuery.isError,
      userQuery.isPending,
    ]
  );

  React.useEffect(() => {
    if (!userQuery.data) return;
    applyUserProfileToSession(profile, userQuery.data);
  }, [profile, userQuery.data]);

  React.useEffect(() => {
    if (!authUser || userQuery.data || !sessionProfileFallback) return;
    const { firstName, lastName } = splitPersonName(authUser.name);
    profile.hydrateFromProfile({
      username: authUser.login,
      firstName,
      lastName,
      mobile: authUser.phone ?? "",
      avatarUrl: authUser.profileUrl,
    });
  }, [authUser, profile, sessionProfileFallback, userQuery.data]);

  const handleResetPassword = React.useCallback(
    async (newPassword: string) => {
      try {
        const updated = await changePassword(newPassword);
        setAuthUserState(updated);
        const { firstName, lastName } = splitPersonName(updated.name);
        profile.hydrateFromProfile({
          username: updated.login,
          firstName,
          lastName,
          mobile: updated.phone ?? "",
          avatarUrl: updated.profileUrl,
        });
        await userQuery.refetch();
        toast.success("Password updated");
      } catch (error) {
        const message = isApiError(error)
          ? error.message
          : "Unable to change password. Try again.";
        toast.error("Could not change password", { description: message });
        throw error;
      }
    },
    [profile, userQuery]
  );

  const handleSaveProfile = React.useCallback(
    async (values: ProfileFormValues) => {
      if (!userId) return;
      try {
        const patch: UserProfileUpdateRequest = {
          name: joinPersonName(values.firstName, values.lastName),
          phone: values.mobile.trim() === "" ? null : values.mobile.trim(),
        };
        const pendingAvatar = profile.getPendingAvatarFile();
        const updated = await updateUserById(userId, patch, pendingAvatar);
        profile.clearPendingAvatarFile();
        applyUserProfileToSession(profile, updated);
        setAuthUserState(getAuthUser());
        await userQuery.refetch();
        toast.success("Profile saved");
      } catch (error) {
        toast.error("Could not save profile", {
          description: userFacingApiMessage(error),
        });
        throw error;
      }
    },
    [profile, userId, userQuery]
  );

  if (!sessionReady) {
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <PageContentSkeleton variant="form" />
      </>
    );
  }

  if (!userId || !authUser) {
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <ErrorState
          title="Not signed in"
          description="Sign in again to load your profile."
        />
      </>
    );
  }

  if (userQuery.isPending && !userQuery.data && !sessionProfileFallback) {
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <PageContentSkeleton variant="form" />
      </>
    );
  }

  const profileSource = userQuery.data ?? (sessionProfileFallback ? authUser : null);

  if (!profileSource) {
    const description = userFacingApiMessage(userQuery.error);
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <ErrorState title="Profile unavailable" description={description}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void userQuery.refetch()}
          >
            Retry
          </Button>
        </ErrorState>
      </>
    );
  }

  const { firstName, lastName } = splitPersonName(profileSource.name);

  return (
    <>
      <DashboardChrome title={headerTitle} actions={headerActions} />
      <ProfileScreen
        username={profileSource.login}
        defaultFirstName={firstName}
        defaultLastName={lastName}
        defaultMobile={profileSource.phone ?? ""}
        avatarUrl={resolveProfileImageUrl(
          profile.avatarUrl ?? profileSource.profileUrl
        )}
        onSaveDisabledChange={setSaveDisabled}
        onDirtyChange={setIsDirty}
        onSaveProfile={handleSaveProfile}
        onResetPassword={handleResetPassword}
        onAvatarChange={(file) => {
          profile.setAvatarFromFile(file);
        }}
      />
    </>
  );
}