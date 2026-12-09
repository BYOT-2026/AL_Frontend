/**
 * Role option for the New User role selector — from GET /api/v1/roles.
 */
export type RoleOption = {
  /** Wire value for POST /api/v1/users `role` (e.g. sales_rep). */
  code: string;
  /** Display label shown in the selector. */
  name: string;
};