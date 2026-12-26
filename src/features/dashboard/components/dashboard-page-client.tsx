"use client";

import * as React from "react";

import { ApprovalsPageClient } from "@/features/approval";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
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
  const canViewDashboard = useRequirePermission("dashboard.view");
  const { hasPermission } = useAuth();
  const metricsEnabled = useAuthenticatedQueriesEnabled(canViewDashboard);
  const canViewOverview =
    metricsEnabled &&
    (hasPermission("dashboard.money_snapshot.view") ||
      hasPermission("dashboard.leakage.view") ||
      hasPermission("dashboard.inventory_pulse.view"));
  const canViewOperations =
    metricsEnabled &&
    (hasPermission("dashboard.unmapped_tally.view") ||
      hasPermission("dashboard.stuck_sales_orders.view") ||
      hasPermission("dashboard.delivery_payment_status.view") ||
      hasPermission("dashboard.overdue_samples.view"));
  const canViewRepPerformance =
    metricsEnabled && hasPermission("dashboard.rep_performance.view");
  const canViewLogins = hasPermission("login.view");
  const queriesEnabled = useAuthenticatedQueriesEnabled(
    canViewDashboard && canViewLogins
  );
  const [selectedDate, setSelectedDate] = React.useState<string | undefined>();
  const firstLoginsQuery = useFirstDailyLogins(queriesEnabled, selectedDate);
  const shownDate = selectedDate ?? firstLoginsQuery.data?.date;

  if (!canViewDashboard) {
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
        overviewMetrics={
          canViewOverview ? (
            <DashboardOverviewMetrics canView={hasPermission} />
          ) : null
        }
        salesRepPerformance={
          canViewRepPerformance ? <DashboardSalesRepPerformance /> : null
        }
        currentOperations={
          canViewOperations ? (
            <DashboardCurrentOperations canView={hasPermission} />
          ) : null
        }
      />
    </>
  );
}
