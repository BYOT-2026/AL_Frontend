/**
 * Registered by AuthProvider — refresh or sign-out when API returns 401.
 */
let handler: (() => void | Promise<void>) | null = null;

export function registerAuthFailureHandler(
  next: (() => void | Promise<void>) | null
): void {
  handler = next;
}

export async function runAuthFailureHandler(): Promise<void> {
  if (!handler) return;
  await handler();
}