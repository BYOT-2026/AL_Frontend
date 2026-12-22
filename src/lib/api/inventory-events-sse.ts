import { z } from "zod";

import { resolveApiBaseUrl } from "@/lib/api/resolve-api-base-url";

const inventoryEventDataSchema = z.object({
  version: z.union([z.string(), z.number()]).transform(String),
});

export type InventorySseEvent =
  | { type: "ready"; version: string }
  | { type: "inventory.changed"; version: string };

export function inventoryEventsStreamUrl(): string {
  const base = resolveApiBaseUrl();
  return `${base}/api/v1/inventory/events`;
}

export function parseInventorySseEvent(
  eventType: string,
  rawData: string
): InventorySseEvent | null {
  const trimmed = rawData.trim();
  if (trimmed === "") return null;

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(trimmed);
  } catch {
    return null;
  }

  const parsed = inventoryEventDataSchema.safeParse(parsedJson);
  if (!parsed.success) return null;

  if (eventType === "ready") {
    return { type: "ready", version: parsed.data.version };
  }
  if (eventType === "inventory.changed") {
    return { type: "inventory.changed", version: parsed.data.version };
  }
  return null;
}

export type InventoryEventsSubscription = {
  close: () => void;
};

const BASE_RECONNECT_MS = 2_000;
const MAX_RECONNECT_MS = 30_000;

/**
 * Subscribes to inventory SSE with session cookies. Calls {@link onEvent} for
 * `ready` and `inventory.changed`. Reconnects on errors unless {@link abortSignal} aborts.
 */
export function subscribeInventoryEvents(options: {
  onEvent: (event: InventorySseEvent) => void;
  onConnectionIssue?: (reason: "error" | "capacity") => void;
  abortSignal?: AbortSignal;
}): InventoryEventsSubscription {
  if (typeof window === "undefined" || typeof EventSource === "undefined") {
    return { close: () => {} };
  }

  let closed = false;
  let source: EventSource | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectDelayMs = BASE_RECONNECT_MS;

  const clearReconnect = () => {
    if (reconnectTimer != null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  const close = () => {
    closed = true;
    clearReconnect();
    source?.close();
    source = null;
  };

  const scheduleReconnect = () => {
    if (closed || options.abortSignal?.aborted) return;
    clearReconnect();
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, reconnectDelayMs);
    reconnectDelayMs = Math.min(reconnectDelayMs * 2, MAX_RECONNECT_MS);
  };

  const handleParsed = (event: InventorySseEvent) => {
    reconnectDelayMs = BASE_RECONNECT_MS;
    options.onEvent(event);
  };

  const connect = () => {
    if (closed || options.abortSignal?.aborted) return;

    source?.close();
    const next = new EventSource(inventoryEventsStreamUrl(), {
      withCredentials: true,
    });
    source = next;

    next.addEventListener("ready", (message) => {
      const event = parseInventorySseEvent(
        "ready",
        (message as MessageEvent<string>).data
      );
      if (event) handleParsed(event);
    });

    next.addEventListener("inventory.changed", (message) => {
      const event = parseInventorySseEvent(
        "inventory.changed",
        (message as MessageEvent<string>).data
      );
      if (event) handleParsed(event);
    });

    next.onopen = () => {
      reconnectDelayMs = BASE_RECONNECT_MS;
    };

    next.onerror = () => {
      next.close();
      if (closed) return;
      if (next.readyState === EventSource.CLOSED) {
        options.onConnectionIssue?.("capacity");
      } else {
        options.onConnectionIssue?.("error");
      }
      scheduleReconnect();
    };
  };

  options.abortSignal?.addEventListener("abort", close, { once: true });
  connect();

  return { close };
}