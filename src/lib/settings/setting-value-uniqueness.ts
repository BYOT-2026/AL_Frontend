import { brandNameToWire } from "@/lib/masters/brand/brand-name";
import { formatGstRateForDisplay } from "@/lib/masters/format-gst-rate";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  GST_RATE_SETTING_DIGITS_PATTERN,
  gstRateSettingValueToWire,
} from "@/lib/settings/gst-rate-setting-value";

/** Canonical key for duplicate checks (type + value). */
export function normalizeSettingValueKey(
  settingType: string,
  value: string
): string {
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (settingType === DROPDOWN_SETTING_TYPE.brand) {
    return (brandNameToWire(trimmed) ?? trimmed).toLowerCase();
  }
  if (settingType === DROPDOWN_SETTING_TYPE.gstRate) {
    const display = formatGstRateForDisplay(trimmed);
    if (display && GST_RATE_SETTING_DIGITS_PATTERN.test(display)) {
      return gstRateSettingValueToWire(display) ?? trimmed;
    }
    if (GST_RATE_SETTING_DIGITS_PATTERN.test(trimmed)) {
      return gstRateSettingValueToWire(trimmed) ?? trimmed;
    }
    return trimmed;
  }
  return trimmed;
}

export function settingValueDuplicateAmong(
  items: readonly { id: string; value: string }[],
  settingType: string,
  candidate: string,
  options?: { excludeId?: string }
): boolean {
  const key = normalizeSettingValueKey(settingType, candidate);
  if (!key) return false;
  return items.some((item) => {
    if (options?.excludeId && item.id === options.excludeId) return false;
    return normalizeSettingValueKey(settingType, item.value) === key;
  });
}

export const settingValueDuplicateMessage =
  "This value already exists for this type";