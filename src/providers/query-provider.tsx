"use client";

import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { createQueryClient } from "@/lib/query/query-client";

/**
 * Isolated QueryClient provider for Storybook and tests.
 * Always creates a fresh client so demos do not share cache.
 */
export function QueryProvider({
  children,
  client,
}: {
  children: React.ReactNode;
  client?: ReturnType<typeof createQueryClient>;
}) {
  const [queryClient] = React.useState(() => client ?? createQueryClient());
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
