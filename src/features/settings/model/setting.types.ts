import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import { settingValueInputSchema } from "@/lib/settings/setting-value";

export const settingStatusSchema = z.enum(["active", "disabled"]);

export type SettingStatus = z.infer<typeof settingStatusSchema>;

export const settingResponseDtoSchema = z.object({
  id: apiIdSchema,
  value: z.string(),
  type: z.string(),
  status: settingStatusSchema,
  updated_at: z.string(),
});

export type SettingResponseDto = z.infer<typeof settingResponseDtoSchema>;

export type Setting = {
  id: string;
  value: string;
  type: string;
  status: SettingStatus;
  updatedAt: string;
};

export function normalizeSetting(dto: SettingResponseDto): Setting {
  return {
    id: dto.id,
    value: dto.value,
    type: dto.type,
    status: dto.status,
    updatedAt: dto.updated_at,
  };
}

export const settingListResponseDtoSchema = z.object({
  items: z.array(settingResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

/** Backend max page size for `GET /api/v1/settings`. */
export const SETTINGS_LIST_PAGE_LIMIT = 100;

export const listSettingsQuerySchema = z.object({
  type: z.string().trim().optional(),
  status: settingStatusSchema.optional(),
  limit: z
    .number()
    .int()
    .min(1)
    .max(SETTINGS_LIST_PAGE_LIMIT)
    .optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListSettingsQuery = z.infer<typeof listSettingsQuerySchema>;

export const settingCreateRequestSchema = z.object({
  type: z.string().trim().min(1).max(100),
  value: settingValueInputSchema,
  status: settingStatusSchema.optional().default("active"),
});

export type SettingCreateRequest = z.infer<typeof settingCreateRequestSchema>;

export const settingUpdateRequestSchema = z.object({
  type: z.string().trim().min(1).max(100).nullable().optional(),
  value: settingValueInputSchema.nullable().optional(),
  status: settingStatusSchema.nullable().optional(),
});

export type SettingUpdateRequest = z.infer<typeof settingUpdateRequestSchema>;