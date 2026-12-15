"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { formatGstApplicabilityForDisplay } from "@/lib/settings/catalog-tax-setting";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Not set",
  loadingPlaceholder: "Loading…",
  searchPlaceholder: "Search…",
  emptyText: "No matching values.",
  noOptionsText: "No values yet.",
  createFooterLabel: "+ New GST Applicability",
  createDialogTitle: "New GST Applicability",
  createFieldLabel: "GST applicability",
  createSubmitLabel: "Add GST applicability",
  createErrorTitle: "Could not add value",
  valueExistsMessage: "This value already exists",
  valueRequiredMessage: "Enter a value",
};

export function CatalogGstApplicabilitySelect({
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
      type={DROPDOWN_SETTING_TYPE.gstApplicability}
      copy={COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      valueMaxLength={50}
      formatOptionLabel={formatGstApplicabilityForDisplay}
      allowDeselect
    />
  );
}