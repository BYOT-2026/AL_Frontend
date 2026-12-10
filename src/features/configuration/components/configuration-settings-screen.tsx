"use client";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";

/**
 * Configuration → Settings shell until product fields are defined.
 */
export function ConfigurationSettingsScreen() {
  return (
    <>
      <DashboardChrome title="Settings" />
      <PageContainer>
        <ContentArea className="gap-6">
          <EmptyState
            title="Settings placeholder"
            description="Owner and system preferences will be built here."
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}