"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreateStockTransferForm } from "@/features/stock-transfer/components/create-stock-transfer-form";
import type { StockTransferBatchResult } from "@/features/stock-transfer/api/create-stock-transfers-batch";
import type { StockTransferBatchFormValues } from "@/features/stock-transfer/model/stock-transfer-batch.schema";
import type { StockTransferCreateRequest } from "@/features/stock-transfer/model/stock-transfer.types";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import { STOCK_ADJUSTMENT_DIALOG_SHELL_CLASS } from "@/features/stock-adjustment/components/stock-adjustment-dialog-shell";

export type CreateStockTransferDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryItems: InventoryItem[];
  inventoryLoading?: boolean;
  isSubmitting?: boolean;
  onSubmitBatch: (input: {
    values: StockTransferBatchFormValues;
    entries: { index: number; request: StockTransferCreateRequest }[];
  }) => Promise<StockTransferBatchResult[]>;
  onBatchComplete?: (results: StockTransferBatchResult[]) => void;
};

export function CreateStockTransferDialog({
  open,
  onOpenChange,
  inventoryItems,
  inventoryLoading,
  isSubmitting,
  onSubmitBatch,
  onBatchComplete,
}: CreateStockTransferDialogProps) {
  const [formSession, setFormSession] = React.useState(0);
  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      setFormSession((value) => value + 1);
    }
    wasOpenRef.current = open;
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={STOCK_ADJUSTMENT_DIALOG_SHELL_CLASS}
        showCloseButton
      >
        <DialogHeader className="shrink-0 border-b border-border/60 px-4 py-3">
          <DialogTitle>New Transfer</DialogTitle>
        </DialogHeader>
        {open ? (
          <CreateStockTransferForm
            key={formSession}
            className="min-h-0 flex-1"
            embeddedInDialog
            catalogsEnabled={open}
            inventoryItems={inventoryItems}
            inventoryLoading={inventoryLoading}
            isSubmitting={isSubmitting}
            onCancel={() => onOpenChange(false)}
            onSubmitBatch={onSubmitBatch}
            onBatchComplete={onBatchComplete}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}