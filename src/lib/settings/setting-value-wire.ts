import { brandNameToWire } from "@/lib/masters/brand/brand-name";
import { gstRateSettingValueToWire } from "@/lib/settings/gst-rate-setting-value";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

/** Setting `value` on create/update — brand is always lower case on the wire. */
export function settingValueToWire(settingType: string, value: string): string {
  const trimmed = value.trim();
  if (settingType === DROPDOWN_SETTING_TYPE.brand) {
    return brandNameToWire(trimmed) ?? trimmed;
  }
  if (settingType === DROPDOWN_SETTING_TYPE.gstRate) {
    return gstRateSettingValueToWire(trimmed) ?? trimmed;
  }
  return trimmed;
}