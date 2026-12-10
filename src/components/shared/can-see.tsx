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
 * Use for shell visibility: configuration flyout items (`users.manage`, `roles.manage`),
 * module nav links (`facilities.manage`, …), and header actions — not for route guards
 * (use `useRequirePermission` on the page client). Not security; backend enforces keys.
 */
export function CanSee({ permission, children }: CanSeeProps) {
  const { hasPermission, isBootstrapping } = useAuth();

  if (isBootstrapping) return null;
  if (!hasPermission(permission)) return null;

  return <>{children}</>;
}

/** @deprecated Prefer `CanSee` — same behavior. */
export const Can = CanSee;