"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  isQuotationPaymentKind,
  quotationIsCreditedFromPaymentKind,
  type QuotationPaymentKind,
} from "@/features/quotation/model/quotation-credit-advance";

/** White modal panels hide the default `border-input` radio ring. */
const MODAL_RADIO_CLASS =
  "border-foreground/25 bg-background dark:border-input dark:bg-input/30";

export type QuotationCreditAdvanceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quotationNumberLabel?: string;
  busy?: boolean;
  onConfirm: (isCredited: boolean) => void;
};

export function QuotationCreditAdvanceDialog({
  open,
  onOpenChange,
  quotationNumberLabel,
  busy = false,
  onConfirm,
}: QuotationCreditAdvanceDialogProps) {
  const [kind, setKind] = React.useState<QuotationPaymentKind | null>(null);

  const description = quotationNumberLabel
    ? `${quotationNumberLabel} will be submitted to the sales order stage. This quotation can no longer be edited as a draft.`
    : "This quotation will be submitted to the sales order stage and can no longer be edited as a draft.";

  return (
    <Dialog
      open={open}
      modal
      onOpenChange={(nextOpen) => {
        if (busy) return;
        if (!nextOpen) setKind(null);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className={modalDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Credit or advance?</DialogTitle>
        </DialogHeader>
        <GlassIamDialogScrollArea>
          <DialogDescription className="m-0">{description}</DialogDescription>
          <div className="mt-4 grid gap-3">
            <p
              id="quotation-payment-kind-label"
              className="text-sm font-medium"
            >
              Is this quotation on credit or advance?
            </p>
            <RadioGroup
              aria-labelledby="quotation-payment-kind-label"
              value={kind ?? ""}
              disabled={busy}
              onValueChange={(value) => {
                if (isQuotationPaymentKind(value)) setKind(value);
              }}
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value="credit"
                  id="quotation-payment-credit"
                  className={MODAL_RADIO_CLASS}
                />
                <Label htmlFor="quotation-payment-credit">Credit</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value="advance"
                  id="quotation-payment-advance"
                  className={MODAL_RADIO_CLASS}
                />
                <Label htmlFor="quotation-payment-advance">Advance</Label>
              </div>
            </RadioGroup>
          </div>
        </GlassIamDialogScrollArea>
        <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              setKind(null);
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="saveSubmit"
            disabled={busy || kind == null}
            onClick={() => {
              if (kind == null) return;
              onConfirm(quotationIsCreditedFromPaymentKind(kind));
            }}
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : null}
            Submit to sales order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
