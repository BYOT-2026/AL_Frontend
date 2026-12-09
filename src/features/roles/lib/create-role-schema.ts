import { z } from "zod";

import { requiredString } from "@/lib/forms/validation";

/**
 * Create Role form — presentation validation until IAM roles API lands.
 * Categories are path strings; subcategories are filled when provided.
 */
export const createRoleSchema = z.object({
  name: requiredString("Role name is required"),
  moduleIds: z.array(z.string()),
  categoryPaths: z.array(z.string()),
  subcategoryIds: z.array(z.string()),
});

export type CreateRoleFormValues = z.infer<typeof createRoleSchema>;

export const CREATE_ROLE_DEFAULT_VALUES: CreateRoleFormValues = {
  name: "",
  moduleIds: [],
  categoryPaths: [],
  subcategoryIds: [],
};
