"use client";

import * as React from "react";
import { toast } from "sonner";

import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { changePassword } from "@/features/auth/api/change-password";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useUnsavedChangesGuard } from "@/features/dashboard/providers/unsaved-changes-provider";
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
import { fileFromAvatarBlobUrl } from "@/features/profile/lib/pending-avatar-file";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";
import {
  joinPersonName,
  splitPersonName,
  type UserProfile,
  type UserProfileUpdateRequest,
} from "@/features/users/types/user-profile.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { getAuthUser, setAuthUser } from "@/lib/auth/session";

function applyUserProfileToSession(
  hydrateFromProfile: ProfileSessionValue["hydrateFromProfile"],
  user: UserProfile
) {
  const { firstName, lastName } = splitPersonName(user.name);
  hydrateFromProfile({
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

/** My Profile — GET /api/v1/users/{user_id}; Save → PATCH same path. */
export function ProfilePageClient() {
  const profile = useProfileSession();
  const { user: authUser, isBootstrapping } = useAuth();
  const [authUserState, setAuthUserState] = React.useState<AuthUser | null>(null);

  React.useEffect(() => {
    if (authUser) setAuthUserState(authUser);
  }, [authUser]);

  const activeUser = authUserState ?? authUser;
  const userId = activeUser?.id ?? null;
  const userQuery = useUserProfile(
    !isBootstrapping && userId ? userId : null
  );
  const [saveDisabled, setSaveDisabled] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);
  useUnsavedChangesGuard(isDirty);

  const headerTitle = React.useMemo(
    () => (
      <DocumentHeaderStatusBadges>
        {isDirty ? (
          <StatusBadge status="Not saved" tone="warning" compact />
        ) : (
          <StatusBadge status="Saved" tone="success" compact />
        )}
      </DocumentHeaderStatusBadges>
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
          isBootstrapping ||
          (userQuery.isLoading && !userQuery.data && !activeUser) ||
          (userQuery.isError && !activeUser)
        }
      >
        Save
      </Button>
    ),
    [
      isDirty,
      saveDisabled,
      activeUser,
      isBootstrapping,
      userQuery.data,
      userQuery.isError,
      userQuery.isLoading,
    ]
  );

  const hydrateFromProfile = profile.hydrateFromProfile;

  React.useEffect(() => {
    if (!userQuery.data) return;
    applyUserProfileToSession(hydrateFromProfile, userQuery.data);
  }, [hydrateFromProfile, userQuery.data]);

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
        toast.error("Could not change password", {
          description: userFacingApiMessage(error),
        });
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
        let pendingAvatar = profile.getPendingAvatarFile();
        if (!pendingAvatar) {
          pendingAvatar = await fileFromAvatarBlobUrl(profile.avatarUrl);
        }
        const updated = await updateUserById(
          userId,
          patch,
          pendingAvatar ?? undefined
        );
        const sentAvatar = Boolean(pendingAvatar);
        const avatarDidNotPersist = sentAvatar && !updated.profileUrl;
        if (avatarDidNotPersist) {
          toast.warning("Profile saved", {
            description:
              "Your photo was not stored — the server did not return a profile URL. Check storage on the server or try again.",
          });
          applyUserProfileToSession(profile.hydrateFromProfile, updated);
          setAuthUserState(getAuthUser());
          await userQuery.refetch();
          return false;
        }

        if (sentAvatar && updated.profileUrl) {
          profile.clearPendingAvatarFile();
        }
        toast.success("Profile saved");
        applyUserProfileToSession(profile.hydrateFromProfile, updated);
        setAuthUserState(getAuthUser());
        await userQuery.refetch();
      } catch (error) {
        toast.error("Could not save profile", {
          description: userFacingApiMessage(error),
        });
        throw error;
      }
    },
    [profile, userId, userQuery]
  );

  if (isBootstrapping) {
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <PageContentSkeleton variant="form" />
      </>
    );
  }

  if (!userId || !activeUser) {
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

  const profileSource =
    userQuery.data ?? (userQuery.isLoading ? activeUser : null);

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