"use client";

import * as React from "react";

import { splitPersonName } from "@/features/users/types/user-profile.types";
import { getAuthUser } from "@/lib/auth/session";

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
 * then GET user detail.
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

  React.useEffect(() => {
    const fromAuth = readAuthProfile();
    setUsername(initialUsername ?? fromAuth.username);
    setFirstName(fromAuth.firstName);
    setLastName(fromAuth.lastName);
    setMobileState(fromAuth.mobile);
    setAvatarUrl(fromAuth.avatarUrl);
    setIsHydrated(true);
  }, [initialUsername]);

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
        setAvatarUrl(values.avatarUrl);
      }
    },
    []
  );

  const setAvatarFromFile = React.useCallback((file: File) => {
    const nextUrl = URL.createObjectURL(file);
    revokeBlobUrl(avatarUrlRef.current);
    avatarUrlRef.current = nextUrl;
    setAvatarUrl(nextUrl);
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
