import { z } from "zod";

export const ACTIVITY_OUTCOME_REASON_MAX_LENGTH = 2000;

export const activityOutcomeReasonSchema = z
  .string()
  .trim()
  .min(1, "Message is required")
  .max(
    ACTIVITY_OUTCOME_REASON_MAX_LENGTH,
    `Message must be ${ACTIVITY_OUTCOME_REASON_MAX_LENGTH} characters or fewer`
  );