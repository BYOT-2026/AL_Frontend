import { z } from "zod";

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