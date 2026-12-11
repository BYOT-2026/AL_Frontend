"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { ensureDefaultAdjustmentTags } from "@/features/settings/api/ensure-default-adjustment-tags";
import { listActiveSettingValues } from "@/features/settings/api/list-settings";
import { settingDropdownQueryKey } from "@/features/settings/hooks/use-setting-dropdown-options";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

type UseAdjustmentTagOptionsConfig = {
  enabled?: boolean;
};

export function useAdjustmentTagOptions(
  config: UseAdjustmentTagOptionsConfig = {}
) {
  const enabled = config.enabled ?? true;
  const authEnabled = useAuthenticatedQueriesEnabled(enabled);

  return useQuery({
    queryKey: settingDropdownQueryKey(DROPDOWN_SETTING_TYPE.adjustmentTag),
    queryFn: async () => {
      const type = DROPDOWN_SETTING_TYPE.adjustmentTag;
      const active = await listActiveSettingValues(type);
      if (active.length > 0) {
        return active;
      }
      const seeded = await ensureDefaultAdjustmentTags();
      if (!seeded) {
        return active;
      }
      return listActiveSettingValues(type);
    },
    enabled: authEnabled,
    staleTime: 60_000,
  });
}