/**
 * Role option for the New User role selector.
 *
 * Assumptions until IAM roles API is contracted:
 * - `id` — stable key from the future API (client may mint a UUID when creating locally)
 * - `name` — display label shown in the selector
 */
export type RoleOption = {
  id: string;
  name: string;
};
