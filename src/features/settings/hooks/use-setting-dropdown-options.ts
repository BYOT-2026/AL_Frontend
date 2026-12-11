"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { listActiveSettingValues } from "@/features/settings/api/list-settings";
import type { DropdownSettingType } from "@/lib/settings/dropdown-setting-types";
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
    queryFn: () => listActiveSettingValues(type),
    enabled: authEnabled,
    staleTime: 60_000,
  });
}