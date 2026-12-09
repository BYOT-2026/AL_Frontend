import { z } from "zod";

import { evaluatePasswordStrength } from "@/features/profile/lib/password-strength";
import {
  optionalMobileDigits,
  optionalPersonName,
  requiredPersonName,
  requiredString,
} from "@/lib/forms/validation";

/**
 * New User create form — presentation validation until IAM create-user API lands.
 */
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
  roleId: requiredString("Select a role"),
});

export type NewUserFormValues = z.infer<typeof newUserSchema>;

export const NEW_USER_DEFAULT_VALUES: NewUserFormValues = {
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  mobile: "",
  roleId: "",
};
