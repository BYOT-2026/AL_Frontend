"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  stockAdjustmentFacilityLabel,
  stockAdjustmentListItemDetailsFromRow,
} from "@/features/stock-adjustment/model/stock-adjustment-list-display";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { isZeroInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { formatAdjustmentTagForDisplay } from "@/lib/settings/adjustment-tag-setting";
import {
  GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
} from "@/lib/status-styles";
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { cn } from "@/lib/utils";

function DetailField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {label}
      </dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export type StockAdjustmentDetailDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referenceLabel: string;
  adjustment: StockAdjustment | null;
  /** @deprecated List rows include names from the API; optional override only. */
  itemLabel?: string | null;
  /** @deprecated List rows include names from the API; optional override only. */
  facilityLabel?: string | null;
};

export function StockAdjustmentDetailDialog({
  open,
  onOpenChange,
  referenceLabel,
  adjustment,
  itemLabel,
  facilityLabel,
}: StockAdjustmentDetailDialogProps) {
  const destinationLabel =
    adjustment?.destination?.trim() ?
      formatAdjustmentTagForDisplay(adjustment.destination)
    : "—";

  const qtyDelta = adjustment?.qtyDelta ?? "";
  const qtyClassName =
    qtyDelta === "" || isZeroInventoryQty(qtyDelta) ?
      "text-muted-foreground tabular-nums"
    : qtyDelta.trim().startsWith("-") ?
      "text-destructive tabular-nums font-medium"
    : "tabular-nums font-medium text-status-success";

  const createdAtLabel = React.useMemo(() => {
    if (!adjustment?.createdAt) return "—";
    const parsed = new Date(adjustment.createdAt);
    if (Number.isNaN(parsed.getTime())) return adjustment.createdAt;
    return parsed.toLocaleString();
  }, [adjustment?.createdAt]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={glassIamDialogContentClassName("max-w-lg gap-0 p-0")}
        showCloseButton
      >
        <DialogHeader className="shrink-0 border-b border-border/60 px-4 py-3">
          <DialogTitle>{referenceLabel}</DialogTitle>
        </DialogHeader>
        {adjustment ? (
          <GlassIamDialogScrollArea>
          <dl className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-2">
            <DetailField label="Date">{createdAtLabel}</DetailField>
            <DetailField label="Qty change">
              <span className={qtyClassName}>
                {formatInventoryQtyForDisplay(adjustment.qtyDelta)}
              </span>
            </DetailField>
            <DetailField label="Adjustment tag">{destinationLabel}</DetailField>
            <DetailField label="Location">
              {facilityLabel?.trim() ||
                stockAdjustmentFacilityLabel(adjustment)}
            </DetailField>
            <DetailField label="Item">
              {itemLabel?.trim() ||
                stockAdjustmentListItemDetailsFromRow(adjustment).title}
            </DetailField>
            <DetailField label="Reason">
              <span className="whitespace-pre-wrap break-words">
                {adjustment.reason}
              </span>
            </DetailField>
          </dl>
          </GlassIamDialogScrollArea>
        ) : null}
        <DialogFooter
          className={cn(
            GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
            "mt-0 gap-2 mx-0 mb-0 shrink-0 px-4 sm:px-6"
          )}
        >
          <DialogClose render={<Button type="button" variant="outline" />}>
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}