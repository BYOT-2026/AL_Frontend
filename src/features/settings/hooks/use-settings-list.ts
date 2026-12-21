"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import {
  listSettings,
  listSettingsAllPages,
} from "@/features/settings/api/list-settings";
import type { ListSettingsQuery } from "@/features/settings/model/setting.types";
import { createQueryKey } from "@/lib/query/query-keys";

export function settingsListQueryKey(query: ListSettingsQuery & { loadAllPages?: boolean }) {
  return createQueryKey("settings", "list", query);
}

export function useSettingsList(
  query: ListSettingsQuery & {
    enabled?: boolean;
    /** Page through results when a type can exceed the API page size (100). */
    loadAllPages?: boolean;
  } = {}
) {
  const { enabled = true, loadAllPages = false, ...listQuery } = query;
  const authEnabled = useAuthenticatedQueriesEnabled(enabled);

  return useQuery({
    queryKey: settingsListQueryKey({ ...listQuery, loadAllPages }),
    queryFn: () =>
      loadAllPages ? listSettingsAllPages(listQuery) : listSettings(listQuery),
    enabled: authEnabled,
  });
}