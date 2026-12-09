"use client";

import * as React from "react";

import { useAuth } from "@/features/auth/providers/auth-provider";
import type { PermissionKey } from "@/lib/permissions";

export type CanSeeProps = {
  /** Required permission key — children render only when the user has this key. */
  permission: PermissionKey;
  children: React.ReactNode;
};

/**
 * Renders children only when `useAuth().hasPermission(permission)` is true.
 * Use for sidebar items, menus, and actions (not as security).
 */
export function CanSee({ permission, children }: CanSeeProps) {
  const { hasPermission, isBootstrapping } = useAuth();

  if (isBootstrapping) return null;
  if (!hasPermission(permission)) return null;

  return <>{children}</>;
}

/** @deprecated Prefer `CanSee` — same behavior. */
export const Can = CanSee;