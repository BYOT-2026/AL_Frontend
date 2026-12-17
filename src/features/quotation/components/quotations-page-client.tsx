"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { QuotationsScreen } from "@/features/quotation/components/quotations-screen";
import { useQuotationsList } from "@/features/quotation/hooks/use-quotations-list";
import { SELLING_QUOTATIONS_NEW_ROUTE } from "@/lib/routes/master-routes";

export function QuotationsPageClient() {
  const router = useRouter();
  const queriesEnabled = useAuthenticatedQueriesEnabled();

  const listQuery = useQuotationsList({
    enabled: queriesEnabled,
    limit: 50,
    offset: 0,
  });

  return (
    <>
      <DashboardChrome
        title="Sales Quotation"
        actions={
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            onClick={() => router.push(SELLING_QUOTATIONS_NEW_ROUTE)}
          >
            + New Quotation
          </Button>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          <QuotationsScreen
            items={listQuery.data?.items ?? []}
            total={listQuery.data?.total ?? 0}
            isLoading={listQuery.isLoading}
            error={listQuery.error}
            onRetry={() => void listQuery.refetch()}
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}