"use client";

import styles from "./overview-palette.module.css";
import { ListChecks } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ContentArea, Grid, PageContainer } from "@/components/layouts/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FirstDailyLoginsCard } from "@/features/dashboard/components/first-daily-logins-card";
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";

type DashboardTab = "overview" | "operations" | "approvals" | "team";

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

  const [selection, setSelection] = useState<DashboardTab>();
  const sections = [
    {
      value: "overview",
      label: "Key metrics",
      visible: Boolean(overviewMetrics),
    },
    {
      value: "operations",
      label: "Operations",
      visible: Boolean(currentOperations),
    },
    { value: "approvals", label: "Approvals", visible: true },
    { value: "team", label: "Team", visible: showTeam },
  ] as const;
  const tabs = sections.filter((section) => section.visible);
  const activeTab = tabs.find((tab) => tab.value === selection) ?? tabs[0];

  return (
    <PageContainer>
      <ContentArea>
        <Tabs
          className={styles.overview}
          value={activeTab.value}
          onValueChange={(value) =>
            setSelection(tabs.find((tab) => tab.value === value)?.value)
          }
        >
          <TabsList variant="line" aria-label="Dashboard sections">
            {tabs.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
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
            <Card className="surface-frost rounded-2xl ring-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 font-semibold">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--status-purple-bg) text-(--status-purple-fg) dark:bg-(--status-purple-bg-dark) dark:text-(--status-purple-fg-dark)">
                    <ListChecks aria-hidden="true" className="size-4" />
                  </span>
                  Action Queue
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
                    className="surface-frost col-span-full min-w-0 self-start rounded-2xl ring-0 sm:[--card-spacing:--spacing(5)]"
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
