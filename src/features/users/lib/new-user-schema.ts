import { z } from "zod";

import { evaluatePasswordStrength } from "@/features/profile/lib/password-strength";
import {
  optionalMobileDigits,
  optionalPersonName,
  requiredPersonName,
  requiredString,
} from "@/lib/forms/validation";

/** New User create form — maps to POST /api/v1/users via `toCreateUserRequest`. */
export const newUserSchema = z.object({
  username: requiredString("Username is required"),
  password: requiredString("Password is required").refine(
    (value) => evaluatePasswordStrength(value).isStrong,
    {
      message: "Password must meet all strength rules",
    }
  ),
  firstName: requiredPersonName("First name is required"),
  lastName: optionalPersonName(),
  mobile: optionalMobileDigits(),
  /** Role wire code for POST /api/v1/users `role` (e.g. sales_rep). */
  role: requiredString("Select a role"),
});

export type NewUserFormValues = z.infer<typeof newUserSchema>;

export const NEW_USER_DEFAULT_VALUES: NewUserFormValues = {
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  mobile: "",
  role: "",
};
