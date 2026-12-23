"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select category…",
  loadingPlaceholder: "Loading categories…",
  searchPlaceholder: "Search categories…",
  emptyText: "No matching categories.",
  noOptionsText: "No general expense categories yet.",
  createFooterLabel: "+ New General Expense Category",
  createDialogTitle: "New general expense category",
  createFieldLabel: "Category",
  createSubmitLabel: "Add category",
  createErrorTitle: "Could not add general expense category",
  valueExistsMessage: "This general expense category already exists",
  valueRequiredMessage: "Enter a general expense category",
};

export function GeneralExpenseCategorySelect({
  id,
  value,
  onValueChange,
  disabled = false,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.generalExpenseCategories}
      copy={COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      allowDeselect={false}
      allowCreate
      disabled={disabled}
      valueMaxLength={120}
    />
  );
}
