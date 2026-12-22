"use client";

import { MessageSquarePlus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPurchaseOrderRemarkDateTime } from "@/features/purchase-order/model/format-purchase-order-remark";
import type { PurchaseOrderRemark } from "@/features/purchase-order/model/purchase-order.types";
import { cn } from "@/lib/utils";

const PO_REMARKS_SHELL_CLASS =
  "rounded-lg border border-border/60 bg-background/35 p-3.5 backdrop-blur-md";

export type PurchaseOrderRemarksPanelProps = {
  remarks: PurchaseOrderRemark[];
  followUpRemark: string;
  onFollowUpRemarkChange: (value: string) => void;
  onAddRemark: () => void;
  addRemarkPending?: boolean;
  className?: string;
};

export function PurchaseOrderRemarksPanel({
  remarks,
  followUpRemark,
  onFollowUpRemarkChange,
  onAddRemark,
  addRemarkPending = false,
  className,
}: PurchaseOrderRemarksPanelProps) {
  const sorted = [...remarks].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className={cn("space-y-2.5", PO_REMARKS_SHELL_CLASS, className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold">Remarks history</h3>
        <Badge variant="secondary" className="text-[11px] tabular-nums">
          {sorted.length}
        </Badge>
      </div>

      {sorted.length > 0 ? (
        <div className="divide-y divide-border/50">
          {sorted.map((row) => (
            <div
              key={row.id}
              className="flex items-baseline justify-between gap-4 py-1.5 first:pt-0 last:pb-0"
            >
              <p className="text-foreground text-xs whitespace-pre-wrap">
                {row.remarks}
              </p>
              <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">
                {formatPurchaseOrderRemarkDateTime(row.createdAt)}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <form
        className="flex items-center gap-2 border-t border-border/50 pt-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          onAddRemark();
        }}
      >
        <Input
          value={followUpRemark}
          onChange={(event) => onFollowUpRemarkChange(event.target.value)}
          placeholder="Write a dated remark…"
          className="h-8 border-border/60 bg-background/50 text-xs focus-visible:border-ring/60 focus-visible:ring-1"
          aria-label="New remark"
        />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="h-8 shrink-0 gap-1.5 text-xs"
          disabled={addRemarkPending || !followUpRemark.trim()}
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden />
          Save
        </Button>
      </form>
    </div>
  );
}