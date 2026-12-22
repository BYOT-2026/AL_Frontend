import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

/** OpenAPI `ReferenceInput` — keys must match `quotation-openapi-contract.test.ts`. */
export const referenceInputSchema = z.object({
  sales_executive: apiIdSchema.nullable().optional(),
  backup_executive: z.array(apiIdSchema).min(1).nullable().optional(),
  lead_id: apiIdSchema.nullable().optional(),
  customer_id: apiIdSchema.nullable().optional(),
  mobile_number: z.string().nullable().optional(),
  referred_by: z.string().max(200).nullable().optional(),
  is_pos_sale: z.boolean().optional(),
});