import { listSettingsAllPages } from "@/features/settings/api/list-settings";
import { updateSettingById } from "@/features/settings/api/update-setting";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { planGstRateSettingCleanup } from "@/lib/settings/prune-gst-rate-settings";

const settled = { done: false };
let inFlight: Promise<boolean> | null = null;

/** Best-effort: disable duplicate legacy GST rates (e.g. `018` vs `18`). */
export async function pruneLegacyGstRateSettings(): Promise<boolean> {
  if (settled.done) {
    return false;
  }
  if (inFlight) {
    return inFlight;
  }

  inFlight = pruneInner().finally(() => {
    inFlight = null;
    settled.done = true;
  });
  return inFlight;
}

async function pruneInner(): Promise<boolean> {
  const page = await listSettingsAllPages({
    type: DROPDOWN_SETTING_TYPE.gstRate,
  });
  const plan = planGstRateSettingCleanup(page.items);
  if (plan.disableIds.length === 0 && plan.canonicalize.length === 0) {
    return false;
  }

  for (const id of plan.disableIds) {
    await updateSettingById(id, {
      type: DROPDOWN_SETTING_TYPE.gstRate,
      status: "disabled",
    });
  }

  for (const { id, digits } of plan.canonicalize) {
    await updateSettingById(id, {
      type: DROPDOWN_SETTING_TYPE.gstRate,
      value: digits,
      status: "active",
    });
  }

  return true;
}

export function resetPruneLegacyGstRateSettingsCacheForTests(): void {
  settled.done = false;
  inFlight = null;
}