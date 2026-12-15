import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import {
  DEFAULT_ENQUIRY_CANCEL_REASON_VALUES,
  ENQUIRY_CANCEL_REASON_SETTING_TYPE,
} from "@/lib/settings/enquiry-cancel-reason-setting";

let ensureInFlight: Promise<boolean> | null = null;
let ensureSettled = false;

/**
 * Seeds default enquiry cancel reason codes when the type has no rows yet.
 * @returns `true` when defaults were created (caller may refresh lists).
 */
export async function ensureDefaultEnquiryCancelReasons(): Promise<boolean> {
  if (ensureSettled) {
    return false;
  }

  if (!ensureInFlight) {
    ensureInFlight = ensureDefaultEnquiryCancelReasonsInner().finally(() => {
      ensureInFlight = null;
      ensureSettled = true;
    });
  }

  return ensureInFlight;
}

async function ensureDefaultEnquiryCancelReasonsInner(): Promise<boolean> {
  const probe = await listSettings({
    type: ENQUIRY_CANCEL_REASON_SETTING_TYPE,
    limit: 1,
    offset: 0,
  });
  if (probe.total > 0) {
    return false;
  }

  for (const value of DEFAULT_ENQUIRY_CANCEL_REASON_VALUES) {
    await createSetting({
      type: ENQUIRY_CANCEL_REASON_SETTING_TYPE,
      value,
      status: "active",
    });
  }

  return true;
}

/** Test-only: reset module cache between cases. */
export function resetEnsureDefaultEnquiryCancelReasonsCacheForTests(): void {
  ensureSettled = false;
  ensureInFlight = null;
}