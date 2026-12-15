"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useStockWriteInventory } from "@/features/inventory/hooks/use-stock-write-inventory";
import { inventoryPageUrlPatch } from "@/features/inventory/model/inventory-page-url";
import type { StockAdjustmentBatchResult } from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import {
  CREATE_STOCK_ADJUSTMENT_FORM_ID,
  CreateStockAdjustmentForm,
} from "@/features/stock-adjustment/components/create-stock-adjustment-form";
import { useCreateStockAdjustmentsBatch } from "@/features/stock-adjustment/hooks/use-create-stock-adjustments-batch";
import { clearStockAdjustmentDraft } from "@/features/stock-adjustment/lib/stock-adjustment-draft-session";
import { STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE } from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";
import { STOCK_INVENTORY_ROUTE } from "@/lib/routes/master-routes";

export function CreateStockAdjustmentPageClient() {
  const canCreate = useRequirePermission("stock.adjust");
  const router = useRouter();
  const createBatch = useCreateStockAdjustmentsBatch();
  const { items, isLoading } = useStockWriteInventory(canCreate);
  const [saveDisabled, setSaveDisabled] = React.useState(true);
  const newAdjustmentFormKey = React.useId();

  React.useLayoutEffect(() => {
    clearStockAdjustmentDraft();
  }, []);

  const returnToAdjustmentsTab = React.useCallback(() => {
    router.push(
      STOCK_INVENTORY_ROUTE +
        inventoryPageUrlPatch({ tab: "adjustments", page: 1 })
    );
  }, [router]);

  const handleBack = React.useCallback(() => {
    clearStockAdjustmentDraft();
    returnToAdjustmentsTab();
  }, [returnToAdjustmentsTab]);

  const handleBatchComplete = React.useCallback(
    (results: StockAdjustmentBatchResult[]) => {
      const successCount = results.filter((row) => row.kind === "success").length;
      const errorCount = results.filter((row) => row.kind === "error").length;
      if (successCount > 0 && errorCount === 0) {
        toast.success(
          successCount === 1
            ? "Adjustment created"
            : `${successCount} adjustments created`
        );
        clearStockAdjustmentDraft();
        returnToAdjustmentsTab();
        return;
      }
      if (successCount > 0 && errorCount > 0) {
        toast.warning(
          `${successCount} saved, ${errorCount} failed. Fix the rows marked below and save again.`
        );
        return;
      }
      if (errorCount > 0) {
        toast.error(
          errorCount === 1
            ? "Adjustment failed"
            : `${errorCount} adjustments failed`
        );
      }
    },
    [returnToAdjustmentsTab]
  );

  const headerActions = React.useMemo(
    () => (
      <>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={createBatch.isPending}
          onClick={handleBack}
        >
          Back
        </Button>
        <Button
          type="submit"
          form={CREATE_STOCK_ADJUSTMENT_FORM_ID}
          variant="saveSubmit"
          size="sm"
          disabled={saveDisabled}
          title={
            saveDisabled && !createBatch.isPending
              ? STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE
              : undefined
          }
        >
          {createBatch.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            "Save adjustments"
          )}
        </Button>
      </>
    ),
    [createBatch.isPending, handleBack, saveDisabled]
  );

  if (!canCreate) {
    return null;
  }

  return (
    <>
      <DashboardChrome actions={headerActions} />
      <PageContainer>
        <ContentArea>
          <CreateStockAdjustmentForm
            key={newAdjustmentFormKey}
            showFormTitle={false}
            showInlineActions={false}
            catalogsEnabled
            inventoryItems={items}
            inventoryLoading={isLoading}
            isSubmitting={createBatch.isPending}
            onCancel={handleBack}
            onSaveDisabledChange={setSaveDisabled}
            onSubmitBatch={async ({ entries }) =>
              createBatch.mutateAsync({ entries })
            }
            onBatchComplete={handleBatchComplete}
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}