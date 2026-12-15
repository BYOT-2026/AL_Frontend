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
import type { StockTransferBatchResult } from "@/features/stock-transfer/api/create-stock-transfers-batch";
import {
  CREATE_STOCK_TRANSFER_FORM_ID,
  CreateStockTransferForm,
} from "@/features/stock-transfer/components/create-stock-transfer-form";
import { useCreateStockTransfersBatch } from "@/features/stock-transfer/hooks/use-create-stock-transfers-batch";
import { clearStockTransferDraft } from "@/features/stock-transfer/lib/stock-transfer-draft-session";
import {
  STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE,
} from "@/features/stock-transfer/model/stock-transfer-batch.schema";
import { STOCK_INVENTORY_ROUTE } from "@/lib/routes/master-routes";

export function CreateStockTransferPageClient() {
  const canCreate = useRequirePermission("stock.transfer");
  const router = useRouter();
  const createBatch = useCreateStockTransfersBatch();
  const { items, isLoading } = useStockWriteInventory(canCreate);
  const [saveDisabled, setSaveDisabled] = React.useState(true);
  const newTransferFormKey = React.useId();

  React.useLayoutEffect(() => {
    clearStockTransferDraft();
  }, []);

  const returnToTransfersTab = React.useCallback(() => {
    router.push(
      STOCK_INVENTORY_ROUTE +
        inventoryPageUrlPatch({ tab: "transfers", page: 1 })
    );
  }, [router]);

  const handleBack = React.useCallback(() => {
    clearStockTransferDraft();
    returnToTransfersTab();
  }, [returnToTransfersTab]);

  const handleBatchComplete = React.useCallback(
    (results: StockTransferBatchResult[]) => {
      const successCount = results.filter((row) => row.kind === "success").length;
      const errorCount = results.filter((row) => row.kind === "error").length;
      if (successCount > 0 && errorCount === 0) {
        toast.success(
          successCount === 1
            ? "Transfer created"
            : `${successCount} transfers created`
        );
        clearStockTransferDraft();
        returnToTransfersTab();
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
            ? "Transfer failed"
            : `${errorCount} transfers failed`
        );
      }
    },
    [returnToTransfersTab]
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
          form={CREATE_STOCK_TRANSFER_FORM_ID}
          variant="saveSubmit"
          size="sm"
          disabled={saveDisabled}
          title={
            saveDisabled && !createBatch.isPending
              ? STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE
              : undefined
          }
        >
          {createBatch.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            "Save transfers"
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
          <CreateStockTransferForm
            key={newTransferFormKey}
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