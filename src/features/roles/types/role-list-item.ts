/**
 * Role row for the Roles list — presentation until IAM roles API lands.
 *
 * Assumptions:
 * - `id` — client-minted UUID until create returns a server id
 * - `moduleIds` — selected sidebar modules + Configuration
 * - `categoryPaths` — selected category paths (e.g. `configuration/roles`)
 * - `subcategoryIds` — selected subcategories under those paths (later)
 */
export type RoleListItem = {
  id: string;
  name: string;
  moduleIds: string[];
  categoryPaths: string[];
  subcategoryIds: string[];
};
