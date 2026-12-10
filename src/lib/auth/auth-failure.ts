import { isSigningOut } from "@/lib/auth/sign-out-state";

/**
 * Registered by AuthProvider — refresh or sign-out when API returns 401.
 */
let handler: (() => void | Promise<void>) | null = null;
/** Coalesce parallel 401s into one refresh / sign-out attempt. */
let inFlight: Promise<void> | null = null;

export function registerAuthFailureHandler(
  next: (() => void | Promise<void>) | null
): void {
  handler = next;
}

export async function runAuthFailureHandler(): Promise<void> {
  if (isSigningOut()) return;
  if (!handler) return;
  if (inFlight) {
    await inFlight;
    return;
  }

  inFlight = (async () => {
    try {
      await handler?.();
    } finally {
      inFlight = null;
    }
  })();

  await inFlight;
}