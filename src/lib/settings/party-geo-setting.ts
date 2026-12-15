import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  INDIAN_STATES,
  PARTY_COUNTRIES,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";

/** `GET/POST /api/v1/settings` type for party country dropdowns. */
export const PARTY_COUNTRY_SETTING_TYPE = DROPDOWN_SETTING_TYPE.country;

/** `GET/POST /api/v1/settings` type for party state dropdowns. */
export const PARTY_STATE_SETTING_TYPE = DROPDOWN_SETTING_TYPE.state;

/** Former hardcoded `PartyCountrySelect` options. */
export const DEFAULT_PARTY_COUNTRY_SETTING_VALUES: readonly string[] = [
  ...PARTY_COUNTRIES,
];

/** Former hardcoded `IndianStateSelect` options (states + Other). */
export const DEFAULT_PARTY_STATE_SETTING_VALUES: readonly string[] = [
  ...INDIAN_STATES,
  PARTY_STATE_OTHER,
];