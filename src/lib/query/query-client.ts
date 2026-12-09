import {
  QueryClient,
  type DefaultOptions,
  type QueryClientConfig,
} from "@tanstack/react-query";

import { isApiError, isCancelledError } from "@/lib/api/errors";

/**
 * Shared TanStack Query defaults for the application.
 *
 * Rationale:
 * - Server data is the source of truth; keep a moderate staleTime to avoid refetch spam.
 * - Mutations are never auto-retried (non-idempotent risk).
 * - Auth / validation failures are not retried.
 * - Cancelled requests are not treated as failures by consumers (see `throwOnError` docs).
 * - No persistence to localStorage/sessionStorage — sensitive cache stays in memory.
 */
export const queryDefaultOptions: DefaultOptions = {
  queries: {
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      if (isCancelledError(error)) return false;
      if (isApiError(error)) {
        if (
          error.category === "authentication" ||
          error.category === "authorization" ||
          error.category === "validation" ||
          error.category === "not_found" ||
          error.category === "conflict"
        ) {
          return false;
        }
        if (!error.retryable) return false;
      }
      return failureCount < 2;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
  },
  mutations: {
    retry: false,
  },
};

export function createQueryClient(config?: QueryClientConfig): QueryClient {
  return new QueryClient({
    ...config,
    defaultOptions: {
      queries: {
        ...queryDefaultOptions.queries,
        ...config?.defaultOptions?.queries,
      },
      mutations: {
        ...queryDefaultOptions.mutations,
        ...config?.defaultOptions?.mutations,
      },
    },
  });
}

/**
 * Browser singleton — stable across re-renders / HMR-friendly for App Router.
 * Never share this instance across unrelated Node requests (RSC).
 */
let browserQueryClient: QueryClient | undefined;

export function getBrowserQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    // Server / RSC: always create a fresh client per call tree.
    return createQueryClient();
  }
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}

/** Clear all cached server state (call on logout during IAM). */
export function clearAuthenticatedQueryCache(client: QueryClient): void {
  client.clear();
}

/** Test / Storybook helper. */
export function resetBrowserQueryClient(): void {
  browserQueryClient = undefined;
}
