import { z } from "zod";

import { gstRateToWire } from "@/lib/masters/format-gst-rate";

/** GST rate settings: whole digits only (no symbols or decimals in the UI). */
export const GST_RATE_SETTING_DIGITS_PATTERN = /^\d+$/;

export const gstRateSettingInvalidMessage = "Enter digits only";

/** `018` → `18`, `0` stays `0`. */
export function normalizeGstRateSettingDigits(digits: string): string {
  const onlyDigits = digits.replace(/\D/g, "");
  if (onlyDigits === "") return "";
  const withoutLeadingZeros = onlyDigits.replace(/^0+/, "");
  return withoutLeadingZeros === "" ? "0" : withoutLeadingZeros;
}

export function sanitizeGstRateSettingInput(raw: string): string {
  return normalizeGstRateSettingDigits(raw);
}

/** Canonical wire `value` for GST rate settings. */
export function gstRateSettingValueToWire(value: string): string | null {
  const normalized = normalizeGstRateSettingDigits(value.trim());
  if (!normalized || !GST_RATE_SETTING_DIGITS_PATTERN.test(normalized)) {
    return null;
  }
  return gstRateToWire(normalized);
}

export function createGstRateSettingValueSchema(maxLength = 20) {
  return z
    .string()
    .trim()
    .min(1, "Enter a value")
    .max(maxLength)
    .refine((value) => GST_RATE_SETTING_DIGITS_PATTERN.test(value), {
      message: gstRateSettingInvalidMessage,
    })
    .transform((value) => normalizeGstRateSettingDigits(value));
}

export const gstRateSettingValueSchema = createGstRateSettingValueSchema();