import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import type { DropdownSettingType } from "@/lib/settings/dropdown-setting-types";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  DEFAULT_GST_APPLICABILITY_SETTING_VALUES,
  DEFAULT_TAXABILITY_TYPE_SETTING_VALUES,
  GST_APPLICABILITY_SETTING_TYPE,
  TAXABILITY_TYPE_SETTING_TYPE,
} from "@/lib/settings/catalog-tax-setting";

const settled = new Set<DropdownSettingType>();
const inFlight = new Map<DropdownSettingType, Promise<boolean>>();

export async function ensureDefaultCatalogTaxSettings(
  type:
    | typeof GST_APPLICABILITY_SETTING_TYPE
    | typeof TAXABILITY_TYPE_SETTING_TYPE
): Promise<boolean> {
  if (settled.has(type)) {
    return false;
  }

  const existing = inFlight.get(type);
  if (existing) {
    return existing;
  }

  const task = ensureInner(type).finally(() => {
    inFlight.delete(type);
    settled.add(type);
  });
  inFlight.set(type, task);
  return task;
}

async function ensureInner(
  type:
    | typeof GST_APPLICABILITY_SETTING_TYPE
    | typeof TAXABILITY_TYPE_SETTING_TYPE
): Promise<boolean> {
  const probe = await listSettings({ type, limit: 1, offset: 0 });
  if (probe.total > 0) {
    return false;
  }

  const values =
    type === DROPDOWN_SETTING_TYPE.gstApplicability
      ? DEFAULT_GST_APPLICABILITY_SETTING_VALUES
      : DEFAULT_TAXABILITY_TYPE_SETTING_VALUES;

  for (const value of values) {
    await createSetting({
      type,
      value,
      status: "active",
    });
  }

  return true;
}

export function resetEnsureDefaultCatalogTaxSettingsCacheForTests(): void {
  settled.clear();
  inFlight.clear();
}