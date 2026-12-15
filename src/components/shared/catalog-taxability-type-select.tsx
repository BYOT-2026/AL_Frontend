"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { formatTaxabilityTypeForDisplay } from "@/lib/settings/catalog-tax-setting";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Not set",
  loadingPlaceholder: "Loading…",
  searchPlaceholder: "Search…",
  emptyText: "No matching values.",
  noOptionsText: "No values yet.",
  createFooterLabel: "+ New Taxability Type",
  createDialogTitle: "New Taxability Type",
  createFieldLabel: "Taxability type",
  createSubmitLabel: "Add taxability type",
  createErrorTitle: "Could not add value",
  valueExistsMessage: "This value already exists",
  valueRequiredMessage: "Enter a value",
};

export function CatalogTaxabilityTypeSelect({
  id,
  value,
  onValueChange,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  "aria-invalid"?: boolean;
}) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.taxabilityType}
      copy={COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      valueMaxLength={50}
      formatOptionLabel={formatTaxabilityTypeForDisplay}
      allowDeselect
    />
  );
}