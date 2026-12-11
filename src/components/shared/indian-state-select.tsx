"use client";

import * as React from "react";

import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  INDIAN_STATES,
  isIndianState,
  isPartyCountry,
  PARTY_COUNTRY_INDIA,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";

const INDIAN_STATE_OPTIONS = INDIAN_STATES.map((state) => ({
  value: state,
  label: state,
}));

const OTHER_STATE_OPTION = {
  value: PARTY_STATE_OTHER,
  label: PARTY_STATE_OTHER,
};

export type IndianStateSelectProps = {
  id?: string;
  country: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  "aria-invalid"?: boolean;
};

export function IndianStateSelect({
  id,
  country,
  value,
  onValueChange,
  placeholder = "Select state",
  "aria-invalid": ariaInvalid,
}: IndianStateSelectProps) {
  const options = React.useMemo(() => {
    if (country === PARTY_COUNTRY_OTHER) {
      return [OTHER_STATE_OPTION];
    }

    const trimmed = value.trim();
    const withOther = [...INDIAN_STATE_OPTIONS, OTHER_STATE_OPTION];

    if (
      trimmed &&
      trimmed !== PARTY_STATE_OTHER &&
      !isIndianState(trimmed)
    ) {
      return [{ value: trimmed, label: trimmed }, ...withOther];
    }

    return withOther;
  }, [country, value]);

  const resolvedCountry = isPartyCountry(country) ? country : PARTY_COUNTRY_INDIA;

  return (
    <SearchableSelect
      id={id}
      className="w-full"
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder={placeholder}
      searchPlaceholder={
        resolvedCountry === PARTY_COUNTRY_OTHER
          ? "State"
          : "Search states…"
      }
      emptyText="No matching state."
      aria-invalid={ariaInvalid}
    />
  );
}