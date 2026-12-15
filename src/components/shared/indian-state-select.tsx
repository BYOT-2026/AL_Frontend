"use client";

import * as React from "react";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import {
  isPartyCountry,
  PARTY_COUNTRY_INDIA,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const PARTY_STATE_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select state",
  loadingPlaceholder: "Loading states…",
  searchPlaceholder: "Search states…",
  emptyText: "No matching states.",
  noOptionsText: "No states yet.",
  createFooterLabel: "+ New State",
  createDialogTitle: "New state",
  createFieldLabel: "State",
  createSubmitLabel: "Add state",
  createErrorTitle: "Could not add state",
  valueExistsMessage: "This state already exists",
  valueRequiredMessage: "Enter a state",
};

export type IndianStateSelectProps = {
  id?: string;
  country: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  "aria-invalid"?: boolean;
};

/**
 * State field — active `GET /api/v1/settings?type=state` values.
 * When country is Other, only the "Other" state option is shown.
 */
export function IndianStateSelect({
  id,
  country,
  value,
  onValueChange,
  placeholder = PARTY_STATE_COPY.selectPlaceholder,
  "aria-invalid": ariaInvalid,
}: IndianStateSelectProps) {
  const resolvedCountry = isPartyCountry(country) ? country : PARTY_COUNTRY_INDIA;
  const countryIsOther = resolvedCountry === PARTY_COUNTRY_OTHER;

  const additionalKnownValues = React.useMemo(
    () => (countryIsOther ? [PARTY_STATE_OTHER] : undefined),
    [countryIsOther]
  );

  const mergeOptionValues = React.useCallback(
    (knownValues: readonly string[], current: string) => {
      if (countryIsOther) {
        return [PARTY_STATE_OTHER];
      }
      const trimmed = current.trim();
      if (!trimmed) return knownValues;
      if (knownValues.includes(trimmed)) return knownValues;
      return [...knownValues, trimmed];
    },
    [countryIsOther]
  );

  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.state}
      copy={{ ...PARTY_STATE_COPY, selectPlaceholder: placeholder }}
      id={id}
      value={countryIsOther ? PARTY_STATE_OTHER : value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      valueMaxLength={100}
      allowCreate={!countryIsOther}
      additionalKnownValues={additionalKnownValues}
      mergeOptionValues={mergeOptionValues}
    />
  );
}