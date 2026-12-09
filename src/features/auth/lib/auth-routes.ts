/** Routes that must not probe GET /auth/me before the user signs in. */
export function isAuthPublicRoute(pathname: string | null): boolean {
  if (!pathname) return true;
  return pathname === "/login" || pathname === "/";
}