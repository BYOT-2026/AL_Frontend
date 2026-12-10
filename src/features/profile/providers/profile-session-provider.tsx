"use client";

import * as React from "react";

import { splitPersonName } from "@/features/users/types/user-profile.types";
import { getAuthUser, subscribeAuthSession } from "@/lib/auth/session";

export type ProfileSessionNames = {
  firstName: string;
  lastName: string;
};

export type ProfileSessionHydrate = {
  username: string;
  firstName: string;
  lastName: string;
  mobile: string;
  avatarUrl?: string | null;
};

export type ProfileSessionValue = {
  username: string;
  firstName: string;
  lastName: string;
  mobile: string;
  avatarUrl: string | null;
  /** False until sessionStorage auth snapshot is applied (avoids SSR mismatch). */
  isHydrated: boolean;
  setNames: (names: ProfileSessionNames) => void;
  setMobile: (mobile: string) => void;
  hydrateFromProfile: (values: ProfileSessionHydrate) => void;
  setAvatarFromFile: (file: File) => void;
  /** Cropped avatar waiting for PATCH `profile` on Save. */
  getPendingAvatarFile: () => File | null;
  clearPendingAvatarFile: () => void;
};

const ProfileSessionContext = React.createContext<ProfileSessionValue | null>(
  null
);

/** SSR-safe empty snapshot — never read sessionStorage during render. */
const EMPTY_PROFILE = {
  username: "",
  firstName: "",
  lastName: "",
  mobile: "",
  avatarUrl: null as string | null,
};

function revokeBlobUrl(url: string | null) {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}

/**
 * Seed chrome from auth login user until GET /users/{id} hydrates Profile.
 * Username ← `login`; name split into first/last.
 */
function readAuthProfile() {
  const user = getAuthUser();
  if (!user) return EMPTY_PROFILE;
  const { firstName, lastName } = splitPersonName(user.name);
  return {
    username: user.login,
    firstName,
    lastName,
    mobile: user.phone ?? "",
    avatarUrl: user.profileUrl,
  };
}

/**
 * Account profile session — empty on SSR / first paint, then auth session,
 * then GET user detail. Re-seeds when login/logout updates the auth snapshot.
 */
export function ProfileSessionProvider({
  children,
  initialUsername,
}: {
  children: React.ReactNode;
  initialUsername?: string;
}) {
  const [username, setUsername] = React.useState(
    () => initialUsername ?? EMPTY_PROFILE.username
  );
  const [firstName, setFirstName] = React.useState(EMPTY_PROFILE.firstName);
  const [lastName, setLastName] = React.useState(EMPTY_PROFILE.lastName);
  const [mobile, setMobileState] = React.useState(EMPTY_PROFILE.mobile);
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(
    EMPTY_PROFILE.avatarUrl
  );
  const [isHydrated, setIsHydrated] = React.useState(false);
  const avatarUrlRef = React.useRef<string | null>(null);
  const pendingAvatarFileRef = React.useRef<File | null>(null);

  const applyAuthSnapshot = React.useCallback(() => {
    const user = getAuthUser();
    const fromAuth = readAuthProfile();
    setUsername(initialUsername ?? fromAuth.username);
    setFirstName(fromAuth.firstName);
    setLastName(fromAuth.lastName);
    setMobileState(fromAuth.mobile);

    if (!user) {
      revokeBlobUrl(avatarUrlRef.current);
      avatarUrlRef.current = null;
      pendingAvatarFileRef.current = null;
      setAvatarUrl(null);
    } else {
      setAvatarUrl((prev) => {
        // Keep local crop preview until a persisted profile URL exists.
        if (prev?.startsWith("blob:")) return prev;
        return fromAuth.avatarUrl;
      });
    }

    setIsHydrated(true);
  }, [initialUsername]);

  React.useEffect(() => {
    applyAuthSnapshot();
    return subscribeAuthSession(applyAuthSnapshot);
  }, [applyAuthSnapshot]);

  React.useEffect(() => {
    return () => {
      revokeBlobUrl(avatarUrlRef.current);
    };
  }, []);

  const setNames = React.useCallback((names: ProfileSessionNames) => {
    setFirstName(names.firstName.trim());
    setLastName(names.lastName.trim());
  }, []);

  const setMobile = React.useCallback((value: string) => {
    setMobileState(value.trim());
  }, []);

  const hydrateFromProfile = React.useCallback(
    (values: ProfileSessionHydrate) => {
      setUsername(values.username);
      setFirstName(values.firstName);
      setLastName(values.lastName);
      setMobileState(values.mobile);
      if (values.avatarUrl !== undefined) {
        const serverUrl = values.avatarUrl ?? null;
        setAvatarUrl((prev) => {
          /** Keep crop preview until PATCH returns a persisted `profile_url`. */
          if (prev?.startsWith("blob:")) {
            if (!serverUrl || serverUrl === prev) {
              return prev;
            }
            pendingAvatarFileRef.current = null;
            revokeBlobUrl(prev);
            if (avatarUrlRef.current === prev) {
              avatarUrlRef.current = null;
            }
            return serverUrl;
          }
          pendingAvatarFileRef.current = null;
          return serverUrl;
        });
      }
    },
    []
  );

  const setAvatarFromFile = React.useCallback((file: File) => {
    const nextUrl = URL.createObjectURL(file);
    revokeBlobUrl(avatarUrlRef.current);
    avatarUrlRef.current = nextUrl;
    pendingAvatarFileRef.current = file;
    setAvatarUrl(nextUrl);
  }, []);

  const getPendingAvatarFile = React.useCallback(() => {
    return pendingAvatarFileRef.current;
  }, []);

  const clearPendingAvatarFile = React.useCallback(() => {
    pendingAvatarFileRef.current = null;
  }, []);

  const value = React.useMemo<ProfileSessionValue>(
    () => ({
      username,
      firstName,
      lastName,
      mobile,
      avatarUrl,
      isHydrated,
      setNames,
      setMobile,
      hydrateFromProfile,
      setAvatarFromFile,
      getPendingAvatarFile,
      clearPendingAvatarFile,
    }),
    [
      username,
      firstName,
      lastName,
      mobile,
      avatarUrl,
      isHydrated,
      setNames,
      setMobile,
      hydrateFromProfile,
      setAvatarFromFile,
      getPendingAvatarFile,
      clearPendingAvatarFile,
    ]
  );

  return (
    <ProfileSessionContext.Provider value={value}>
      {children}
    </ProfileSessionContext.Provider>
  );
}

export function useProfileSession(): ProfileSessionValue {
  const value = React.useContext(ProfileSessionContext);
  if (!value) {
    throw new Error(
      "useProfileSession must be used within ProfileSessionProvider"
    );
  }
  return value;
}
