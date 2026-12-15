import { z } from "zod";

export const PAN_CHARACTER_LENGTH = 10;

export const PAN_EXACT_LENGTH_MESSAGE = `PAN must be exactly ${PAN_CHARACTER_LENGTH} characters`;

export const PAN_UPPERCASE_MESSAGE = "PAN must use capital letters only";

/** When PAN is non-empty it must be uppercase and exactly 10 characters (after trim). */
export function refinePanWhenPresent(
  pan: string | undefined,
  ctx: z.RefinementCtx
): void {
  const value = pan?.trim() ?? "";
  if (value.length === 0) {
    return;
  }

  if (/[a-z]/.test(value)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: PAN_UPPERCASE_MESSAGE,
      path: ["pan"],
    });
    return;
  }

  if (value.length !== PAN_CHARACTER_LENGTH) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: PAN_EXACT_LENGTH_MESSAGE,
      path: ["pan"],
    });
  }
}