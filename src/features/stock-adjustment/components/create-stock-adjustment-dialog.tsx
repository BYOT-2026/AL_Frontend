"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreateStockAdjustmentForm } from "@/features/stock-adjustment/components/create-stock-adjustment-form";
import type { StockAdjustmentBatchResult } from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import type { StockAdjustmentBatchFormValues } from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";
import type { StockAdjustmentCreateRequest } from "@/features/stock-adjustment/model/stock-adjustment.types";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import { STOCK_ADJUSTMENT_DIALOG_SHELL_CLASS } from "@/features/stock-adjustment/components/stock-adjustment-dialog-shell";

export type CreateStockAdjustmentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryItems: InventoryItem[];
  inventoryLoading?: boolean;
  isSubmitting?: boolean;
  onSubmitBatch: (input: {
    values: StockAdjustmentBatchFormValues;
    entries: { index: number; request: StockAdjustmentCreateRequest }[];
  }) => Promise<StockAdjustmentBatchResult[]>;
  onBatchComplete?: (results: StockAdjustmentBatchResult[]) => void;
};

export function CreateStockAdjustmentDialog({
  open,
  onOpenChange,
  inventoryItems,
  inventoryLoading,
  isSubmitting,
  onSubmitBatch,
  onBatchComplete,
}: CreateStockAdjustmentDialogProps) {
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
          <DialogTitle>New Adjustment</DialogTitle>
        </DialogHeader>
        {open ? (
          <CreateStockAdjustmentForm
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