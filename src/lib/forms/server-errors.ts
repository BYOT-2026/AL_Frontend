import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import type { FieldErrors } from "@/lib/api/errors";

/**
 * Map normalized API field errors onto React Hook Form fields.
 * Unknown keys are collected for form-level presentation by the caller.
 */
export function applyServerFieldErrors<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
  fieldErrors: FieldErrors | undefined
): string[] {
  if (!fieldErrors) return [];

  const unmapped: string[] = [];

  for (const [field, raw] of Object.entries(fieldErrors)) {
    const message = Array.isArray(raw) ? raw[0] : raw;
    if (!message) continue;

    // React Hook Form accepts dotted paths; modules define matching schema keys.
    setError(field as Path<TFieldValues>, {
      type: "server",
      message,
    });
  }

  return unmapped;
}

export function firstFieldErrorMessage(
  fieldErrors: FieldErrors | undefined
): string | undefined {
  if (!fieldErrors) return undefined;
  for (const value of Object.values(fieldErrors)) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (Array.isArray(value) && value[0]) return value[0];
  }
  return undefined;
}
