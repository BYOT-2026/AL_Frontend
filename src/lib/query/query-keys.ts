/**
 * Query key conventions — factories only, no business module keys yet.
 *
 * Structure:
 *   [module, scope?, id?, filters?]
 *
 * Examples (future modules):
 *   ['users', 'list', { page: 1, q: 'ada' }]
 *   ['users', 'detail', userId]
 *   ['roles', 'list']
 *
 * Invalidation:
 *   queryClient.invalidateQueries({ queryKey: ['users'] })           // module
 *   queryClient.invalidateQueries({ queryKey: ['users', 'list'] })    // lists
 *   queryClient.invalidateQueries({ queryKey: ['users', 'detail', id] })
 */

export type QueryKeyPart =
  string | number | boolean | null | Record<string, unknown>;

export function createQueryKey(
  module: string,
  ...parts: QueryKeyPart[]
): readonly unknown[] {
  return [module, ...parts] as const;
}

export const queryKeyRoot = {
  /** Reserved for future authenticated session-scoped prefixes. */
  session: ["session"] as const,
} as const;
