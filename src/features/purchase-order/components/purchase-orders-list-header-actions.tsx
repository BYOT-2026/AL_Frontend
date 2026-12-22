"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
export type PurchaseOrdersListHeaderActionsProps = {
  queueSelectedCount: number;
  busy?: boolean;
  onCreatePo: () => void;
};

export function PurchaseOrdersListHeaderActions({
  queueSelectedCount,
  busy = false,
  onCreatePo,
}: PurchaseOrdersListHeaderActionsProps) {
  return (
    <Button
      type="button"
      variant="saveSubmit"
      size="sm"
      className="shrink-0 gap-1.5"
      disabled={busy}
      onClick={onCreatePo}
    >
      <Plus className="size-4" aria-hidden />
      {queueSelectedCount > 0 ? "Create PO" : "New PO"}
    </Button>
  );
}