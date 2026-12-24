"use client";

import Link from "next/link";
import { sellingSalesOrderDetailRoute } from "@/lib/routes/master-routes";
import { ApprovalCustomerName } from "@/features/approval/components/approval-customer-name";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatApprovalDate,
  formatApprovalOrderNumber,
  formatApprovalType,
} from "@/features/approval/model/approval-display";
import type { Approval } from "@/features/approval/model/approval.types";

export function ApprovalDetailsDialog({
  approval,
  trigger,
  onClose,
}: {
  approval: Approval;
  trigger: HTMLButtonElement | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent finalFocus={() => trigger}>
        <DialogHeader className="pr-8">
          <DialogTitle>
            {formatApprovalType(approval.kind)} request
            {approval.kind === "refund" && approval.refundNumber
              ? ` · ${approval.refundNumber.toUpperCase()}`
              : ""}
          </DialogTitle>
          <DialogDescription>
            Requested by {approval.requestedByName} ·{" "}
            {formatApprovalDate(approval.requestedAt)}
          </DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3">
          <ApprovalCustomerName salesOrderId={approval.salesOrderId} />
          {approval.kind === "refund" && (
            <div>
              <dt className="text-muted-foreground">Refund amount</dt>
              <dd className="font-medium tabular-nums">
                {approval.refundAmount
                  ? `₹${approval.refundAmount}`
                  : "Unavailable"}
              </dd>
            </div>
          )}
          {approval.salesOrderNumber && (
            <div>
              <dt className="text-muted-foreground">Sales order</dt>
              <dd>
                {approval.salesOrderId ? (
                  <Link
                    className="hover:underline"
                    href={sellingSalesOrderDetailRoute(approval.salesOrderId)}
                  >
                    {formatApprovalOrderNumber(approval.salesOrderNumber)}
                  </Link>
                ) : (
                  formatApprovalOrderNumber(approval.salesOrderNumber)
                )}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-muted-foreground">Reason</dt>
            <dd className="wrap-break-word">
              {approval.reason?.trim() || "—"}
            </dd>
          </div>
        </dl>
      </DialogContent>
    </Dialog>
  );
}
