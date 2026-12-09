"use client";

import * as React from "react";
import { toast } from "sonner";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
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
import {
  joinPersonName,
  splitPersonName,
  type UserProfile,
} from "@/features/users/types/user-profile.types";
import { isApiError } from "@/lib/api/errors";
import { getAuthUser, setAuthUser } from "@/lib/auth/session";

const MUST_CHANGE_PASSWORD_HINT =
  "Change the temporary password before continuing.";

function isMustChangePasswordBlock(error: unknown): boolean {
  if (!isApiError(error)) return false;
  const message = error.message.toLowerCase();
  return (
    error.code === "PASSWORD_CHANGE_REQUIRED" ||
    message.includes("temporary password") ||
    message.includes("must change password")
  );
}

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
    mustChangePassword: user.mustChangePassword,
  });
}

/**
 * My Profile — loads GET /api/v1/users/{user_id}; Save → PATCH same path.
 * When must_change_password blocks the GET, seed from the login session and
 * force change-password via POST /api/v1/auth/change-password.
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
  const userQuery = useUserProfile(
    !sessionReady || authUser?.mustChangePassword ? null : userId
  );
  const [saveDisabled, setSaveDisabled] = React.useState(false);
  const [passwordFormError, setPasswordFormError] = React.useState<
    string | undefined
  >();

  const requirePasswordChange =
    Boolean(authUser?.mustChangePassword) ||
    isMustChangePasswordBlock(userQuery.error);

  const headerActions = React.useMemo(
    () => (
      <Button
        type="submit"
        form={PROFILE_FORM_ID}
        variant="saveSubmit"
        size="sm"
        disabled={
          saveDisabled ||
          !sessionReady ||
          (!requirePasswordChange &&
            (userQuery.isPending || userQuery.isError))
        }
      >
        Save
      </Button>
    ),
    [
      requirePasswordChange,
      saveDisabled,
      sessionReady,
      userQuery.isError,
      userQuery.isPending,
    ]
  );

  React.useEffect(() => {
    if (!userQuery.data) return;
    applyUserProfileToSession(profile, userQuery.data);
  }, [profile, userQuery.data]);

  const handleResetPassword = React.useCallback(
    async (newPassword: string) => {
      setPasswordFormError(undefined);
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
        setPasswordFormError(message);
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
        const updated = await updateUserById(userId, {
          name: joinPersonName(values.firstName, values.lastName),
          phone: values.mobile.trim() === "" ? null : values.mobile.trim(),
        });
        applyUserProfileToSession(profile, updated);
        setAuthUserState(getAuthUser());
        await userQuery.refetch();
        toast.success("Profile saved");
      } catch (error) {
        const message = isApiError(error)
          ? error.message
          : "Unable to save profile. Try again.";
        toast.error("Could not save profile", { description: message });
        throw error;
      }
    },
    [profile, userId, userQuery]
  );

  if (!sessionReady) {
    return (
      <>
        <DashboardChrome title="Profile" actions={headerActions} />
        <PageContentSkeleton variant="form" />
      </>
    );
  }

  if (!userId || !authUser) {
    return (
      <>
        <DashboardChrome title="Profile" actions={headerActions} />
        <ErrorState
          title="Not signed in"
          description="Sign in again to load your profile."
        />
      </>
    );
  }

  if (requirePasswordChange) {
    const { firstName, lastName } = splitPersonName(authUser.name);
    return (
      <>
        <DashboardChrome title="Profile" actions={headerActions} />
        <ProfileScreen
          username={authUser.login}
          defaultFirstName={firstName}
          defaultLastName={lastName}
          defaultMobile={authUser.phone ?? ""}
          avatarUrl={profile.avatarUrl ?? authUser.profileUrl}
          requirePasswordChange
          passwordChangeNotice={
            passwordFormError ?? MUST_CHANGE_PASSWORD_HINT
          }
          onSaveDisabledChange={setSaveDisabled}
          onResetPassword={handleResetPassword}
          onAvatarChange={(file) => {
            profile.setAvatarFromFile(file);
          }}
        />
      </>
    );
  }

  if (userQuery.isPending) {
    return (
      <>
        <DashboardChrome title="Profile" actions={headerActions} />
        <PageContentSkeleton variant="form" />
      </>
    );
  }

  if (userQuery.isError || !userQuery.data) {
    const description = isApiError(userQuery.error)
      ? userQuery.error.message
      : "Could not load your profile. Try again.";
    return (
      <>
        <DashboardChrome title="Profile" actions={headerActions} />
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

  const { firstName, lastName } = splitPersonName(userQuery.data.name);

  return (
    <>
      <DashboardChrome title="Profile" actions={headerActions} />
      <ProfileScreen
        username={userQuery.data.login}
        defaultFirstName={firstName}
        defaultLastName={lastName}
        defaultMobile={userQuery.data.phone ?? ""}
        avatarUrl={profile.avatarUrl ?? userQuery.data.profileUrl}
        onSaveDisabledChange={setSaveDisabled}
        onSaveProfile={handleSaveProfile}
        onResetPassword={handleResetPassword}
        onAvatarChange={(file) => {
          profile.setAvatarFromFile(file);
        }}
      />
    </>
  );
}
