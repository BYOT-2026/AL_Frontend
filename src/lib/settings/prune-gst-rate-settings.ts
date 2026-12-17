import { formatGstRateForDisplay } from "@/lib/masters/format-gst-rate";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { normalizeGstRateSettingDigits } from "@/lib/settings/gst-rate-setting-value";
import { normalizeSettingValueKey } from "@/lib/settings/setting-value-uniqueness";

export type GstRateSettingRow = {
  id: string;
  value: string;
  status: "active" | "disabled";
};

/** Whole-digit wire values saved before normalization (e.g. `018`). */
export function isLegacyLeadingZeroGstRateSettingValue(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return false;
  }
  return trimmed !== normalizeGstRateSettingDigits(trimmed);
}

export type GstRateSettingCleanupPlan = {
  disableIds: string[];
  canonicalize: { id: string; digits: string }[];
};

function pickGstRateSettingKeeper(
  group: readonly GstRateSettingRow[]
): GstRateSettingRow {
  return [...group].sort((a, b) => {
    const aActive = a.status === "active";
    const bActive = b.status === "active";
    if (aActive !== bActive) {
      return aActive ? -1 : 1;
    }
    const aLegacy = isLegacyLeadingZeroGstRateSettingValue(a.value);
    const bLegacy = isLegacyLeadingZeroGstRateSettingValue(b.value);
    if (aLegacy !== bLegacy) {
      return aLegacy ? 1 : -1;
    }
    return a.id.localeCompare(b.id);
  })[0]!;
}

function canonicalDigitsForSetting(value: string): string {
  const display = formatGstRateForDisplay(value);
  if (display && /^\d+$/.test(display)) {
    return normalizeGstRateSettingDigits(display);
  }
  return normalizeGstRateSettingDigits(value.replace(/\D/g, ""));
}

/** Dedupe by wire key; drop legacy leading-zero rows (e.g. `018` when `18` exists). */
export function planGstRateSettingCleanup(
  items: readonly GstRateSettingRow[]
): GstRateSettingCleanupPlan {
  const byKey = new Map<string, GstRateSettingRow[]>();

  for (const item of items) {
    const key = normalizeSettingValueKey(
      DROPDOWN_SETTING_TYPE.gstRate,
      item.value
    );
    if (!key) continue;
    const group = byKey.get(key) ?? [];
    group.push(item);
    byKey.set(key, group);
  }

  const disableIds: string[] = [];
  const canonicalize: { id: string; digits: string }[] = [];

  for (const group of byKey.values()) {
    if (group.length === 1) {
      const only = group[0]!;
      if (isLegacyLeadingZeroGstRateSettingValue(only.value)) {
        canonicalize.push({
          id: only.id,
          digits: canonicalDigitsForSetting(only.value),
        });
      }
      continue;
    }

    const keeper = pickGstRateSettingKeeper(group);
    for (const item of group) {
      if (item.id === keeper.id) {
        if (isLegacyLeadingZeroGstRateSettingValue(item.value)) {
          canonicalize.push({
            id: item.id,
            digits: canonicalDigitsForSetting(item.value),
          });
        }
        continue;
      }
      disableIds.push(item.id);
    }
  }

  return { disableIds, canonicalize };
}