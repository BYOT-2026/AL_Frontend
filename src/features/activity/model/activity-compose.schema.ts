import { z } from "zod";

import { ACTIVITY_REMARKS_MAX_LENGTH } from "@/features/activity/model/activity.constants";

export const activityComposeFormSchema = z.object({
  via: z.string().trim().min(1, "Communication via is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().trim().min(1, "Time is required"),
  remarks: z
    .string()
    .trim()
    .min(1, "Remarks is required")
    .max(
      ACTIVITY_REMARKS_MAX_LENGTH,
      `Remarks must be ${ACTIVITY_REMARKS_MAX_LENGTH} characters or fewer`
    ),
});

export type ActivityComposeFormValues = z.infer<typeof activityComposeFormSchema>;

export type ActivityComposeFieldErrors = Partial<
  Record<keyof ActivityComposeFormValues, string>
>;

export function parseActivityComposeForm(
  input: ActivityComposeFormValues
):
  | { success: true; data: ActivityComposeFormValues }
  | { success: false; fieldErrors: ActivityComposeFieldErrors } {
  const parsed = activityComposeFormSchema.safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }
  const fieldErrors: ActivityComposeFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key as keyof ActivityComposeFieldErrors]) {
      fieldErrors[key as keyof ActivityComposeFieldErrors] = issue.message;
    }
  }
  return { success: false, fieldErrors };
}