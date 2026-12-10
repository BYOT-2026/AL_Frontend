"use client";

import * as React from "react";

import {
  isSigningOut,
  subscribeSignOutState,
} from "@/lib/auth/sign-out-state";

export function useIsSigningOut(): boolean {
  const [signingOut, setSigningOut] = React.useState(isSigningOut);

  React.useEffect(() => subscribeSignOutState(() => setSigningOut(isSigningOut())), []);

  return signingOut;
}