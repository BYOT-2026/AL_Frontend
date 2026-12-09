"use client";

import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { getBrowserQueryClient } from "@/lib/query/query-client";

/**
 * Client-side application providers for the Functional Foundation.
 * ThemeProvider remains in the root layout (next-themes + SSR attributes).
 * AuthProvider / PermissionProvider are intentionally deferred to IAM.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const queryClient = React.useState(() => getBrowserQueryClient())[0];

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
