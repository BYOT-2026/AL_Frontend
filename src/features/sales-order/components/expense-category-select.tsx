"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { formatExpenseCategoryForDisplay } from "@/lib/settings/expense-categories-setting";

const COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select category…",
  loadingPlaceholder: "Loading categories…",
  searchPlaceholder: "Search categories…",
  emptyText: "No matching categories.",
  noOptionsText: "No sale expense categories yet.",
  createFooterLabel: "+ New Sales Expense Category",
  createDialogTitle: "New sales expense category",
  createFieldLabel: "Category",
  createSubmitLabel: "Add category",
  createErrorTitle: "Could not add sales expense category",
  valueExistsMessage: "This sales expense category already exists",
  valueRequiredMessage: "Enter a sales expense category",
};

export function ExpenseCategorySelect({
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
      type={DROPDOWN_SETTING_TYPE.expenseCategories}
      copy={COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      allowDeselect={false}
      allowCreate
      disabled={disabled}
      valueMaxLength={120}
      formatOptionLabel={formatExpenseCategoryForDisplay}
    />
  );
}
