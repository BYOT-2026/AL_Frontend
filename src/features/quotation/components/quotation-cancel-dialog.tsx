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
import { QuotationCancelReasonSelect } from "@/features/quotation/components/quotation-cancel-reason-select";

export function QuotationCancelDialog({
  open,
  onOpenChange,
  quotationLabel,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quotationLabel?: string;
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

  const description = quotationLabel
    ? `${quotationLabel} will be cancelled and cannot be edited or submitted afterward.`
    : "This quotation will be cancelled and cannot be edited or submitted afterward.";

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
          <DialogTitle>Cancel quotation?</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <GlassIamDialogScrollArea>
          <FormField
            htmlFor="quotation-cancel-reason"
            label="Reason code"
            error={reasonError ?? undefined}
            required
          >
            <QuotationCancelReasonSelect
              id="quotation-cancel-reason"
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
            Keep quotation
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={handleConfirm}
          >
            Cancel quotation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
