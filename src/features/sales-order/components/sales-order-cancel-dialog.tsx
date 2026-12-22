"use client";

import * as React from "react";

import {
  GlassIamDialogScrollArea,
  glassIamDialogFooterClassName,
  modalDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { SalesOrderCancelReasonSelect } from "@/features/sales-order/components/sales-order-cancel-reason-select";

export function SalesOrderCancelDialog({
  open,
  onOpenChange,
  salesOrderLabel,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salesOrderLabel?: string;
  busy?: boolean;
  onConfirm: (reasonCode: string) => void | Promise<void>;
}) {
  const [reasonCode, setReasonCode] = React.useState("");
  const [reasonError, setReasonError] = React.useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setReasonCode("");
      setReasonError(null);
    }
    onOpenChange(next);
  };

  const description =
    salesOrderLabel ?
      `${salesOrderLabel} will be cancelled. Outstanding demand from this order is cleared.`
    : "This sales order will be cancelled. Outstanding demand from this order is cleared.";

  const handleConfirm = () => {
    const trimmed = reasonCode.trim();
    if (!trimmed) {
      setReasonError("Select a reason code.");
      return;
    }
    setReasonError(null);
    void onConfirm(trimmed);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={modalDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Cancel sales order?</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <GlassIamDialogScrollArea>
          <FormField
            htmlFor="sales-order-cancel-reason"
            label="Reason code"
            error={reasonError ?? undefined}
            required
          >
            <SalesOrderCancelReasonSelect
              id="sales-order-cancel-reason"
              value={reasonCode}
              onValueChange={(next) => {
                setReasonCode(next);
                if (next.trim()) setReasonError(null);
              }}
              aria-invalid={reasonError != null}
              allowCreate
            />
          </FormField>
        </GlassIamDialogScrollArea>
        <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => handleOpenChange(false)}
          >
            Keep order
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={handleConfirm}
          >
            Cancel order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}