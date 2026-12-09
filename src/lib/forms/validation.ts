import { z } from "zod";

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
