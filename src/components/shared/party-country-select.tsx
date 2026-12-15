"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const PARTY_COUNTRY_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select country",
  loadingPlaceholder: "Loading countries…",
  searchPlaceholder: "Search countries…",
  emptyText: "No matching countries.",
  noOptionsText: "No countries yet.",
  createFooterLabel: "+ New Country",
  createDialogTitle: "New country",
  createFieldLabel: "Country",
  createSubmitLabel: "Add country",
  createErrorTitle: "Could not add country",
  valueExistsMessage: "This country already exists",
  valueRequiredMessage: "Enter a country",
};

export type PartyCountrySelectProps = {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  "aria-invalid"?: boolean;
};

/** Country field — active `GET /api/v1/settings?type=country` values. */
export function PartyCountrySelect({
  id,
  value,
  onValueChange,
  placeholder = PARTY_COUNTRY_COPY.selectPlaceholder,
  "aria-invalid": ariaInvalid,
}: PartyCountrySelectProps) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.country}
      copy={{ ...PARTY_COUNTRY_COPY, selectPlaceholder: placeholder }}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      valueMaxLength={100}
    />
  );
}