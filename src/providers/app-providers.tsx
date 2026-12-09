"use client";

import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { ProfileSessionProvider } from "@/features/profile/providers/profile-session-provider";
import { getBrowserQueryClient } from "@/lib/query/query-client";

/**
 * Client-side application providers for the Functional Foundation.
 * ThemeProvider remains in the root layout (next-themes + SSR attributes).
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const queryClient = React.useState(() => getBrowserQueryClient())[0];

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProfileSessionProvider>
          {children}
          <Toaster />
        </ProfileSessionProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
