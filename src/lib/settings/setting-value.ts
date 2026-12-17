import { z } from "zod";

import {
  DROPDOWN_SETTING_TYPE,
  type DropdownSettingType,
} from "@/lib/settings/dropdown-setting-types";
import { createGstRateSettingValueSchema } from "@/lib/settings/gst-rate-setting-value";
/** Letters (any language), digits, and spaces only — no symbols or punctuation. */
export const SETTING_VALUE_ALLOWED_PATTERN = /^[\p{L}\p{N} ]+$/u;

export const settingValueInvalidMessage =
  "Use only letters, numbers, and spaces";

export function isAllowedSettingValue(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && SETTING_VALUE_ALLOWED_PATTERN.test(trimmed);
}

export function createSettingValueSchema(maxLength = 200) {
  return z
    .string()
    .trim()
    .min(1, "Enter a value")
    .max(maxLength)
    .refine((value) => SETTING_VALUE_ALLOWED_PATTERN.test(value), {
      message: settingValueInvalidMessage,
    });
}

export const settingValueInputSchema = createSettingValueSchema(200);

export function settingValueInputSchemaForType(
  settingType: DropdownSettingType,
  maxLength = 200
) {
  if (settingType === DROPDOWN_SETTING_TYPE.gstRate) {
    return createGstRateSettingValueSchema(Math.min(maxLength, 20));
  }
  return createSettingValueSchema(maxLength);
}