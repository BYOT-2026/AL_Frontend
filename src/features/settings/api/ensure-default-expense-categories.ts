import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import {
  DEFAULT_EXPENSE_CATEGORY_VALUES,
  EXPENSE_CATEGORIES_SETTING_TYPE,
} from "@/lib/settings/expense-categories-setting";

let ensureInFlight: Promise<boolean> | null = null;
let ensureSettled = false;

/**
 * Seeds default expense categories when the type has no rows yet.
 * @returns `true` when defaults were created (caller may refresh lists).
 */
export async function ensureDefaultExpenseCategories(): Promise<boolean> {
  if (ensureSettled) {
    return false;
  }

  if (!ensureInFlight) {
    ensureInFlight = ensureDefaultExpenseCategoriesInner().finally(() => {
      ensureInFlight = null;
      ensureSettled = true;
    });
  }

  return ensureInFlight;
}

async function ensureDefaultExpenseCategoriesInner(): Promise<boolean> {
  const probe = await listSettings({
    type: EXPENSE_CATEGORIES_SETTING_TYPE,
    limit: 1,
    offset: 0,
  });
  if (probe.total > 0) {
    return false;
  }

  for (const value of DEFAULT_EXPENSE_CATEGORY_VALUES) {
    await createSetting({
      type: EXPENSE_CATEGORIES_SETTING_TYPE,
      value,
      status: "active",
    });
  }

  return true;
}

/** Test-only: reset module cache between cases. */
export function resetEnsureDefaultExpenseCategoriesCacheForTests(): void {
  ensureSettled = false;
  ensureInFlight = null;
}
