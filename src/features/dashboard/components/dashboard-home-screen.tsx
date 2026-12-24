"use client";

import { ListChecks } from "lucide-react";
import type { ReactNode } from "react";

import { ContentArea, Grid, PageContainer } from "@/components/layouts/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FirstDailyLoginsCard } from "@/features/dashboard/components/first-daily-logins-card";
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";

export type DashboardHomeScreenProps = {
  approvals: ReactNode;
  overviewMetrics?: ReactNode;
  salesRepPerformance?: ReactNode;
  currentOperations?: ReactNode;
  showFirstLogins: boolean;
  firstLoginDate?: string;
  firstLogins?: FirstDailyLogin[];
  firstLoginsLoading?: boolean;
  firstLoginsError?: boolean;
  firstLoginsErrorMessage?: string;
  onRetryFirstLogins?: () => void;
  onFirstLoginDateChange?: (date: string) => void;
};

export function DashboardHomeScreen({
  approvals,
  overviewMetrics,
  salesRepPerformance,
  currentOperations,
  showFirstLogins,
  firstLoginDate,
  firstLogins,
  firstLoginsLoading,
  firstLoginsError,
  firstLoginsErrorMessage,
  onRetryFirstLogins,
  onFirstLoginDateChange,
}: DashboardHomeScreenProps) {
  const showTeam = showFirstLogins || Boolean(salesRepPerformance);

  return (
    <PageContainer>
      <ContentArea>
        <Tabs
          defaultValue={
            overviewMetrics
              ? "overview"
              : currentOperations
                ? "operations"
                : "approvals"
          }
        >
          <TabsList variant="line" aria-label="Dashboard sections">
            {overviewMetrics && (
              <TabsTrigger value="overview">Overview</TabsTrigger>
            )}
            {currentOperations && (
              <TabsTrigger value="operations">Operations</TabsTrigger>
            )}
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
            {showTeam && <TabsTrigger value="team">Team</TabsTrigger>}
          </TabsList>
          {overviewMetrics && (
            <TabsContent value="overview" className="mt-3" keepMounted>
              {overviewMetrics}
            </TabsContent>
          )}
          {currentOperations && (
            <TabsContent value="operations" className="mt-3" keepMounted>
              {currentOperations}
            </TabsContent>
          )}
          <TabsContent value="approvals" className="mt-3" keepMounted>
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 font-semibold">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--status-purple-bg) text-(--status-purple-fg) dark:bg-(--status-purple-bg-dark) dark:text-(--status-purple-fg-dark)">
                    <ListChecks aria-hidden="true" className="size-4" />
                  </span>
                  Approvals
                </CardTitle>
              </CardHeader>
              <CardContent>{approvals}</CardContent>
            </Card>
          </TabsContent>
          {showTeam && (
            <TabsContent value="team" className="mt-3" keepMounted>
              <Grid>
                {showFirstLogins && (
                  <FirstDailyLoginsCard
                    className="self-start"
                    date={firstLoginDate}
                    items={firstLogins}
                    isLoading={firstLoginsLoading}
                    isError={firstLoginsError}
                    errorMessage={firstLoginsErrorMessage}
                    onRetry={onRetryFirstLogins}
                    onDateChange={onFirstLoginDateChange}
                  />
                )}
                {salesRepPerformance}
              </Grid>
            </TabsContent>
          )}
        </Tabs>
      </ContentArea>
    </PageContainer>
  );
}
