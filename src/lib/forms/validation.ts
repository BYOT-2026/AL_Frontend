import { z } from "zod";

import { GSTIN_CHARACTER_LENGTH } from "@/lib/forms/gst-party-form-validation";
import { PAN_CHARACTER_LENGTH } from "@/lib/forms/pan-form-validation";

/**
 * Reusable Zod primitives for forms.
 * Keep business schemas inside feature modules — nothing IAM-specific here.
 */

export const requiredString = (message = "This field is required") =>
  z.string().trim().min(1, message);

/** Optional trimmed string — empty string is allowed and left as-is for form UX. */
export const optionalString = z.string().trim().optional();

export const emailString = (message = "Enter a valid email address") =>
  z.email({ error: message });

/** Letters (any language) and spaces only — no digits or special characters. */
const PERSON_NAME_PATTERN = /^[\p{L}\s]*$/u;

export function sanitizePersonNameInput(value: string): string {
  return value.replace(/[^\p{L}\s]/gu, "");
}

export const requiredPersonName = (
  requiredMessage = "This field is required",
  invalidMessage = "Only letters and spaces are allowed"
) =>
  requiredString(requiredMessage).refine(
    (value) => PERSON_NAME_PATTERN.test(value),
    invalidMessage
  );

export const optionalPersonName = (
  invalidMessage = "Only letters and spaces are allowed"
) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === "" || PERSON_NAME_PATTERN.test(value),
      invalidMessage
    );

/** Optional mobile — empty or up to 10 digits. */
export const optionalMobileDigits = (
  invalidMessage = "Mobile number must be up to 10 digits"
) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{1,10}$/.test(value), invalidMessage);

/** Optional mobile — empty or exactly 10 digits (company line, quotation header). */
export const optionalTenDigitMobile = (
  invalidMessage = "Enter a 10-digit mobile number"
) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{10}$/.test(value), invalidMessage);

export function sanitizeMobileDigitsInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

/** Uppercase alphanumeric only, capped at GSTIN length. */
export function sanitizeGstinInput(value: string): string {
  return value
    .replace(/[^0-9a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, GSTIN_CHARACTER_LENGTH);
}

/** Uppercase alphanumeric only, capped at PAN length. */
export function sanitizePanInput(value: string): string {
  return value
    .replace(/[^0-9a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, PAN_CHARACTER_LENGTH);
}

/**
 * Example generic demo schema used by Storybook / tests only.
 * Not an application domain schema.
 */
export const demoProfileSchema = z
  .object({
    fullName: requiredString("Full name is required"),
    email: emailString(),
    role: requiredString("Select a role"),
    department: z.string().optional(),
    notes: z.string().optional(),
    newsletter: z.boolean(),
    notifications: z.boolean(),
    startDate: z.date().optional(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    product: z.string().optional(),
    searchableItem: z.string().optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export type DemoProfileValues = z.infer<typeof demoProfileSchema>;
