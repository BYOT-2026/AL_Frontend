import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import type { DropdownSettingType } from "@/lib/settings/dropdown-setting-types";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  DEFAULT_PARTY_COUNTRY_SETTING_VALUES,
  DEFAULT_PARTY_STATE_SETTING_VALUES,
  PARTY_COUNTRY_SETTING_TYPE,
  PARTY_STATE_SETTING_TYPE,
} from "@/lib/settings/party-geo-setting";

const settled = new Set<DropdownSettingType>();
const inFlight = new Map<DropdownSettingType, Promise<boolean>>();

/**
 * Seeds legacy country / state lists into settings when a type has no rows yet.
 * @returns `true` when defaults were created (caller may refresh lists).
 */
export async function ensureDefaultPartyGeoSettings(
  type: typeof PARTY_COUNTRY_SETTING_TYPE | typeof PARTY_STATE_SETTING_TYPE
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
  type: typeof PARTY_COUNTRY_SETTING_TYPE | typeof PARTY_STATE_SETTING_TYPE
): Promise<boolean> {
  const probe = await listSettings({ type, limit: 1, offset: 0 });
  if (probe.total > 0) {
    return false;
  }

  const values =
    type === DROPDOWN_SETTING_TYPE.country
      ? DEFAULT_PARTY_COUNTRY_SETTING_VALUES
      : DEFAULT_PARTY_STATE_SETTING_VALUES;

  for (const value of values) {
    await createSetting({
      type,
      value,
      status: "active",
    });
  }

  return true;
}

/** Test-only: reset module cache between cases. */
export function resetEnsureDefaultPartyGeoSettingsCacheForTests(): void {
  settled.clear();
  inFlight.clear();
}