import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import {
  ADJUSTMENT_TAG_SETTING_TYPE,
  DEFAULT_ADJUSTMENT_TAG_VALUES,
} from "@/lib/settings/adjustment-tag-setting";

let ensureAdjustmentTagsInFlight: Promise<boolean> | null = null;
let adjustmentTagsEnsureSettled = false;

/**
 * Creates `wastage` and `rtv` when no rows exist for this type.
 * @returns `true` when defaults were created (caller may refresh lists).
 */
export async function ensureDefaultAdjustmentTags(): Promise<boolean> {
  if (adjustmentTagsEnsureSettled) {
    return false;
  }

  if (!ensureAdjustmentTagsInFlight) {
    ensureAdjustmentTagsInFlight = ensureDefaultAdjustmentTagsInner().finally(
      () => {
        ensureAdjustmentTagsInFlight = null;
        adjustmentTagsEnsureSettled = true;
      }
    );
  }

  return ensureAdjustmentTagsInFlight;
}

async function ensureDefaultAdjustmentTagsInner(): Promise<boolean> {
  const probe = await listSettings({
    type: ADJUSTMENT_TAG_SETTING_TYPE,
    limit: 1,
    offset: 0,
  });
  if (probe.total > 0) {
    return false;
  }

  for (const value of DEFAULT_ADJUSTMENT_TAG_VALUES) {
    await createSetting({
      type: ADJUSTMENT_TAG_SETTING_TYPE,
      value,
      status: "active",
    });
  }

  return true;
}

/** Test-only: reset module cache between cases. */
export function resetEnsureDefaultAdjustmentTagsCacheForTests(): void {
  adjustmentTagsEnsureSettled = false;
  ensureAdjustmentTagsInFlight = null;
}