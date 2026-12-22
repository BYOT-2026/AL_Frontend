"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import {
  subscribeInventoryEvents,
  type InventorySseEvent,
} from "@/lib/api/inventory-events-sse";
import { createQueryKey } from "@/lib/query/query-keys";

const INVALIDATE_DEBOUNCE_MS = 400;

/**
 * One inventory SSE stream per signed-in app shell. Invalidates TanStack Query
 * caches when the server bumps the inventory version.
 */
export function useInventoryEventsSubscription(): void {
  const enabled = useAuthenticatedQueriesEnabled();
  const queryClient = useQueryClient();
  const lastVersionRef = React.useRef<string | null>(null);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (!enabled) return;

    const invalidateInventory = () => {
      if (debounceRef.current != null) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null;
        void queryClient.invalidateQueries({
          queryKey: createQueryKey("inventory"),
        });
      }, INVALIDATE_DEBOUNCE_MS);
    };

    const onEvent = (event: InventorySseEvent) => {
      if (event.type === "ready") {
        lastVersionRef.current = event.version;
        return;
      }
      if (event.version === lastVersionRef.current) return;
      lastVersionRef.current = event.version;
      invalidateInventory();
    };

    const subscription = subscribeInventoryEvents({ onEvent });

    return () => {
      subscription.close();
      if (debounceRef.current != null) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [enabled, queryClient]);
}