import type { components } from "@/lib/api-types";

export type ReferenceInputWire = components["schemas"]["ReferenceInput"] & {
  is_pos_sale?: boolean | null;
};

type OpenApiHasReferencePosSale =
  "is_pos_sale" extends keyof components["schemas"]["ReferenceInput"]
    ? true
    : false;

/**
 * Set to `true` when `pnpm generate:api-types` includes `ReferenceInput.is_pos_sale`.
 * If OpenAPI ships the field, `false` below becomes a type error until you enable wire-up.
 */
export const OPENAPI_REFERENCE_POS_SALE_ENABLED = (true as OpenApiHasReferencePosSale extends true
  ? true
  : false) satisfies boolean;

export function referenceInputWithPosSale(
  base: components["schemas"]["ReferenceInput"],
  isPosSale: boolean
): ReferenceInputWire {
  if (!OPENAPI_REFERENCE_POS_SALE_ENABLED) {
    return base;
  }
  return { ...base, is_pos_sale: isPosSale };
}