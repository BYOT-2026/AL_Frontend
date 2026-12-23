"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { formatEnquiryCancelReasonForDisplay } from "@/lib/settings/enquiry-cancel-reason-setting";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select reason code…",
  loadingPlaceholder: "Loading reason codes…",
  searchPlaceholder: "Search reason codes…",
  emptyText: "No matching reason codes.",
  noOptionsText: "No reason codes yet.",
  createFooterLabel: "+ New Reason Code",
  createDialogTitle: "New reason code",
  createFieldLabel: "Reason code",
  createSubmitLabel: "Add reason code",
  createErrorTitle: "Could not add reason code",
  valueExistsMessage: "This reason code already exists",
  valueRequiredMessage: "Enter a reason code",
};

export function QuotationCancelReasonSelect({
  id,
  value,
  onValueChange,
  "aria-invalid": ariaInvalid,
  allowCreate = true,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  "aria-invalid"?: boolean;
  allowCreate?: boolean;
}) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.reasonCode}
      copy={COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      allowDeselect={false}
      allowCreate={allowCreate}
      formatOptionLabel={formatEnquiryCancelReasonForDisplay}
    />
  );
}
