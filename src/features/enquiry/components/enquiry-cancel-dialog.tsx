"use client";

import * as React from "react";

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
import { EnquiryCancelReasonSelect } from "@/features/enquiry/components/enquiry-cancel-reason-select";
import {
  GlassIamDialogScrollArea,
  modalDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";

export function EnquiryCancelDialog({
  open,
  onOpenChange,
  enquiryLabel,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enquiryLabel?: string;
  busy?: boolean;
  onConfirm: (reasonCode: string) => void | Promise<void>;
}) {
  const [reasonCode, setReasonCode] = React.useState("");
  const [reasonError, setReasonError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) {
      setReasonCode("");
      setReasonError(null);
    }
  }, [open]);

  const description =
    enquiryLabel ?
      `${enquiryLabel} will be cancelled and cannot be edited or converted afterward.`
    : "This enquiry will be cancelled and cannot be edited or converted afterward.";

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={modalDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Cancel enquiry?</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <GlassIamDialogScrollArea>
        <FormField
          htmlFor="enquiry-cancel-reason"
          label="Reason code"
          error={reasonError ?? undefined}
          required
        >
          <EnquiryCancelReasonSelect
            id="enquiry-cancel-reason"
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
            onClick={() => onOpenChange(false)}
          >
            Keep enquiry
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={handleConfirm}
          >
            Cancel enquiry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}