"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { ensureDefaultCatalogTaxSettings } from "@/features/settings/api/ensure-default-catalog-tax-settings";
import { ensureDefaultEnquiryCancelReasons } from "@/features/settings/api/ensure-default-enquiry-cancel-reasons";
import { ensureDefaultExpenseCategories } from "@/features/settings/api/ensure-default-expense-categories";
import { ensureDefaultPartyGeoSettings } from "@/features/settings/api/ensure-default-party-geo-settings";
import { listActiveSettingValues } from "@/features/settings/api/list-settings";
import type { DropdownSettingType } from "@/lib/settings/dropdown-setting-types";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { createQueryKey } from "@/lib/query/query-keys";

export function settingDropdownQueryKey(type: DropdownSettingType) {
  return createQueryKey("settings", "dropdown", type);
}

type UseSettingDropdownOptionsConfig = {
  enabled?: boolean;
};

export function useSettingDropdownOptions(
  type: DropdownSettingType,
  options: UseSettingDropdownOptionsConfig = {}
) {
  const authEnabled = useAuthenticatedQueriesEnabled(options.enabled ?? true);

  return useQuery({
    queryKey: settingDropdownQueryKey(type),
    queryFn: async () => {
      if (
        type === DROPDOWN_SETTING_TYPE.country ||
        type === DROPDOWN_SETTING_TYPE.state
      ) {
        await ensureDefaultPartyGeoSettings(type).catch(() => {
          /* seed is best-effort */
        });
      }
      if (
        type === DROPDOWN_SETTING_TYPE.gstApplicability ||
        type === DROPDOWN_SETTING_TYPE.taxabilityType
      ) {
        await ensureDefaultCatalogTaxSettings(type).catch(() => {
          /* seed is best-effort */
        });
      }
      if (type === DROPDOWN_SETTING_TYPE.reasonCode) {
        await ensureDefaultEnquiryCancelReasons().catch(() => {
          /* seed is best-effort */
        });
      }
      if (type === DROPDOWN_SETTING_TYPE.expenseCategories) {
        await ensureDefaultExpenseCategories().catch(() => {
          /* seed is best-effort */
        });
      }
      return listActiveSettingValues(type);
    },
    enabled: authEnabled,
    staleTime: 60_000,
  });
}
