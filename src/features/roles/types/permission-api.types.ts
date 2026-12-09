import { z } from "zod";

export const permissionItemDtoSchema = z.object({
  key: z.string().min(1),
  description: z.string(),
});

export const permissionListResponseDtoSchema = z.object({
  items: z.array(permissionItemDtoSchema),
});

export type PermissionItem = {
  key: string;
  description: string;
};

export function parsePermissionListResponse(data: unknown): PermissionItem[] {
  const parsed = permissionListResponseDtoSchema.safeParse(data);
  if (!parsed.success) throw parsed.error;
  return parsed.data.items.map((item) => ({
    key: item.key,
    description: item.description,
  }));
}