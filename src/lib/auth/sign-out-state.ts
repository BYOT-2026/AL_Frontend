/**
 * Coordinates intentional logout so IAM queries and token refresh do not run
 * while cookies are being cleared or after the session snapshot is gone.
 */

let signingOut = false;

const listeners = new Set<() => void>();

export function isSigningOut(): boolean {
  return signingOut;
}

export function beginSignOut(): void {
  if (signingOut) return;
  signingOut = true;
  for (const listener of listeners) {
    listener();
  }
}

export function endSignOut(): void {
  if (!signingOut) return;
  signingOut = false;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeSignOutState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}