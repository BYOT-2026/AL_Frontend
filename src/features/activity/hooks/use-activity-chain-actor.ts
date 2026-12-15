"use client";

import * as React from "react";

import type { ActivityChainActorView } from "@/features/activity/model/activity-display";
import { resolveAvatarInitials } from "@/features/profile/lib/avatar-display";
import { useProfileSession } from "@/features/profile/providers/profile-session-provider";

export function useActivityChainActor(): ActivityChainActorView | null {
  const profile = useProfileSession();

  return React.useMemo(() => {
    if (!profile.isHydrated || !profile.username.trim()) return null;
    const username = profile.username.trim();
    const first = profile.firstName.trim();
    const last = profile.lastName.trim();
    const displayName =
      first && last ? `${first} ${last}` : first || last || null;

    return {
      imageUrl: profile.avatarUrl,
      initials: resolveAvatarInitials(username, first, last),
      displayName,
      username,
    };
  }, [
    profile.avatarUrl,
    profile.firstName,
    profile.isHydrated,
    profile.lastName,
    profile.username,
  ]);
}