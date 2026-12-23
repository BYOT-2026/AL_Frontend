import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

/** `GET/POST /api/v1/settings` type for expense categories. */
export const EXPENSE_CATEGORIES_SETTING_TYPE =
  DROPDOWN_SETTING_TYPE.expenseCategories;

/** Default values seeded when a company has no expense categories yet. */
export const DEFAULT_EXPENSE_CATEGORY_VALUES = [
  "Transport",
  "Installation",
  "Site Visit",
  "Packaging",
  "Other",
] as const;

export function formatExpenseCategoryForDisplay(value: string): string {
  return value.trim();
}
