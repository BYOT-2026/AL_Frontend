"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  DEFAULT_QUOTATION_SPLIT_NAME_VALUES,
  formatQuotationSplitNameForDisplay,
} from "@/lib/settings/quotation-split-name-setting";

const QUOTATION_SPLIT_NAME_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Search split names…",
  loadingPlaceholder: "Loading split names…",
  searchPlaceholder: "Search split names…",
  emptyText: "No matching split names.",
  noOptionsText: "No split names yet.",
  createFooterLabel: "+ New Split Name",
  createDialogTitle: "New split name",
  createFieldLabel: "Split name",
  createSubmitLabel: "Add split name",
  createErrorTitle: "Could not add split name",
  valueExistsMessage: "This split name already exists",
  valueRequiredMessage: "Enter a split name",
};

export function QuotationSplitNameSelect({
  id,
  value,
  onValueChange,
  disabled = false,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  "aria-invalid"?: boolean;
}) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.quotationSplitName}
      copy={QUOTATION_SPLIT_NAME_COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      allowCreate
      disabled={disabled}
      additionalKnownValues={DEFAULT_QUOTATION_SPLIT_NAME_VALUES}
      formatOptionLabel={formatQuotationSplitNameForDisplay}
      variant="combobox"
    />
  );
}