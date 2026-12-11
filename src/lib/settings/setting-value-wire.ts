import { brandNameToWire } from "@/lib/masters/brand/brand-name";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

/** Setting `value` on create/update — brand is always lower case on the wire. */
export function settingValueToWire(settingType: string, value: string): string {
  const trimmed = value.trim();
  if (settingType === DROPDOWN_SETTING_TYPE.brand) {
    return brandNameToWire(trimmed) ?? trimmed;
  }
  return trimmed;
}