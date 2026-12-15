import { z } from "zod";

/** Google Gemini API `baseModelId` (e.g. gemini-3.5-flash-lite). */
export const GEMINI_MODEL_ID_PATTERN = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;

export const geminiModelIdInvalidMessage =
  "Use a valid Gemini model id (lowercase letters, numbers, dots, hyphens)";

export function isAllowedGeminiModelId(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 120) return false;
  return GEMINI_MODEL_ID_PATTERN.test(trimmed);
}

export const geminiModelIdInputSchema = z
  .string()
  .trim()
  .min(1, "Select or enter a model id")
  .max(120)
  .refine((value) => GEMINI_MODEL_ID_PATTERN.test(value), {
    message: geminiModelIdInvalidMessage,
  });

/** Fallback may be cleared (empty string). */
export const geminiFallbackModelIdInputSchema = z
  .string()
  .trim()
  .max(120)
  .refine((value) => value === "" || GEMINI_MODEL_ID_PATTERN.test(value), {
    message: geminiModelIdInvalidMessage,
  });