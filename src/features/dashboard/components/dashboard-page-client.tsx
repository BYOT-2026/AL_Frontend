"use client";

import * as React from "react";

import { ApprovalsPageClient } from "@/features/approval";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import {
  DashboardCurrentOperations,
  DashboardOverviewMetrics,
  DashboardSalesRepPerformance,
} from "@/features/dashboard/components/dashboard-metrics";
import { DashboardHomeScreen } from "@/features/dashboard/components/dashboard-home-screen";
import { useFirstDailyLogins } from "@/features/dashboard/hooks/use-first-daily-logins";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

/** Overview home — bento cards for first daily logins and approvals. */
export function DashboardPageClient() {
  const { isBootstrapping, hasPermission } = useAuth();
  const showMetrics = useAuthenticatedQueriesEnabled(
    hasPermission("dashboard.view")
  );
  const canViewLogins = hasPermission("login.view");
  const queriesEnabled = useAuthenticatedQueriesEnabled(canViewLogins);
  const [selectedDate, setSelectedDate] = React.useState<string | undefined>();
  const firstLoginsQuery = useFirstDailyLogins(queriesEnabled, selectedDate);
  const shownDate = selectedDate ?? firstLoginsQuery.data?.date;

  if (isBootstrapping) {
    return null;
  }

  return (
    <>
      <DashboardChrome title="Overview" />
      <DashboardHomeScreen
        showFirstLogins={canViewLogins}
        firstLoginDate={shownDate}
        onFirstLoginDateChange={setSelectedDate}
        firstLogins={firstLoginsQuery.data?.items}
        firstLoginsLoading={firstLoginsQuery.isLoading}
        firstLoginsError={firstLoginsQuery.isError}
        firstLoginsErrorMessage={
          firstLoginsQuery.error
            ? userFacingApiMessage(firstLoginsQuery.error)
            : undefined
        }
        onRetryFirstLogins={() => void firstLoginsQuery.refetch()}
        approvals={<ApprovalsPageClient embedded />}
        overviewMetrics={showMetrics ? <DashboardOverviewMetrics /> : null}
        salesRepPerformance={
          showMetrics ? <DashboardSalesRepPerformance /> : null
        }
        currentOperations={showMetrics ? <DashboardCurrentOperations /> : null}
      />
    </>
  );
}
