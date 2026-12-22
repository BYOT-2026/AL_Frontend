"use client";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PurchaseOrderActionsDropdown } from "@/features/purchase-order/components/purchase-order-actions-dropdown";

export type PurchaseOrderDraftHeaderActionsProps = {
  busy?: boolean;
  saveDisabled?: boolean;
  submitDisabled?: boolean;
  onBack: () => void;
  onSave: () => void;
  onSubmit: () => void;
  onCancelPo: () => void;
};

export function PurchaseOrderDraftHeaderActions({
  busy = false,
  saveDisabled = false,
  submitDisabled = false,
  onBack,
  onSave,
  onSubmit,
  onCancelPo,
}: PurchaseOrderDraftHeaderActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={onBack}
      >
        Back
      </Button>
      <PurchaseOrderActionsDropdown busy={busy} onCancelPo={onCancelPo} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy || saveDisabled}
        onClick={onSave}
      >
        {busy ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Saving…
          </>
        ) : (
          "Save as draft"
        )}
      </Button>
      <Button
        type="button"
        variant="saveSubmit"
        size="sm"
        disabled={busy || submitDisabled}
        onClick={onSubmit}
      >
        Submit PO
      </Button>
    </div>
  );
}