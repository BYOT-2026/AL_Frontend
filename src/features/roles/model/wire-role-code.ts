const WIRE_ROLE_CODE_REGEX = /^[a-z][a-z0-9_]{1,49}$/;

/**
 * POST /roles `code` from the operator's role name — lowercase, spaces → underscores.
 */
export function wireRoleCodeFromRoleName(roleName: string): string {
  return roleName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

export function isValidWireRoleCode(code: string): boolean {
  return WIRE_ROLE_CODE_REGEX.test(code);
}

export function roleNameProducesValidWireCode(roleName: string): boolean {
  return isValidWireRoleCode(wireRoleCodeFromRoleName(roleName));
}