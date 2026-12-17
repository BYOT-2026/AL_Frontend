import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import {
  DEFAULT_QUOTATION_SPLIT_NAME_VALUES,
  QUOTATION_SPLIT_NAME_SETTING_TYPE,
} from "@/lib/settings/quotation-split-name-setting";

let ensureInFlight: Promise<boolean> | null = null;
let ensureSettled = false;

/**
 * Seeds default quotation split names when the type has no rows yet.
 * @returns `true` when defaults were created (caller may refresh lists).
 */
export async function ensureDefaultQuotationSplitNames(): Promise<boolean> {
  if (ensureSettled) {
    return false;
  }

  if (!ensureInFlight) {
    ensureInFlight = ensureDefaultQuotationSplitNamesInner().finally(() => {
      ensureInFlight = null;
      ensureSettled = true;
    });
  }

  return ensureInFlight;
}

async function ensureDefaultQuotationSplitNamesInner(): Promise<boolean> {
  const probe = await listSettings({
    type: QUOTATION_SPLIT_NAME_SETTING_TYPE,
    limit: 1,
    offset: 0,
  });
  if (probe.total > 0) {
    return false;
  }

  for (const value of DEFAULT_QUOTATION_SPLIT_NAME_VALUES) {
    await createSetting({
      type: QUOTATION_SPLIT_NAME_SETTING_TYPE,
      value,
      status: "active",
    });
  }

  return true;
}

/** Test-only: reset module cache between cases. */
export function resetEnsureDefaultQuotationSplitNamesCacheForTests(): void {
  ensureSettled = false;
  ensureInFlight = null;
}