"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { loadCompanyDetailSettingsByType } from "@/features/settings/api/save-company-details-settings";
import {
  companyDetailsFormFromSettings,
  type CompanyDetailsFormValues,
} from "@/lib/settings/company-details-setting";
import { createQueryKey } from "@/lib/query/query-keys";

export function companyDetailsSettingsQueryKey() {
  return createQueryKey("settings", "company-details");
}

export function useCompanyDetailsSettings(options?: { enabled?: boolean }) {
  const authEnabled = useAuthenticatedQueriesEnabled(options?.enabled ?? true);

  return useQuery({
    queryKey: companyDetailsSettingsQueryKey(),
    queryFn: loadCompanyDetailSettingsByType,
    enabled: authEnabled,
    select: (byType): CompanyDetailsFormValues =>
      companyDetailsFormFromSettings(byType),
  });
}