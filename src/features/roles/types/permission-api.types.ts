import { z } from "zod";

export const permissionItemDtoSchema = z.object({
  key: z.string().min(1),
  description: z.string(),
  is_visible: z.boolean(),
});

export const permissionListResponseDtoSchema = z.object({
  items: z.array(permissionItemDtoSchema),
});

export type PermissionItem = {
  key: string;
  description: string;
  isVisible: boolean;
};

export function parsePermissionListResponse(data: unknown): PermissionItem[] {
  const parsed = permissionListResponseDtoSchema.safeParse(data);
  if (!parsed.success) throw parsed.error;
  return parsed.data.items.map((item) => ({
    key: item.key,
    description: item.description,
    isVisible: item.is_visible,
  }));
}

/** Role picker catalogue — backend `is_visible` only (hides deprecated keys). */
export function permissionsForRolePicker(
  items: readonly PermissionItem[]
): PermissionItem[] {
  return items.filter((item) => item.isVisible);
}