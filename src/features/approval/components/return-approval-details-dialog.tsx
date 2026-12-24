"use client";

import { ApprovalCustomerName } from "@/features/approval/components/approval-customer-name";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatApprovalDate,
  formatApprovalOrderNumber,
} from "@/features/approval/model/approval-display";
import type { Approval } from "@/features/approval/model/approval.types";
import { useSalesOrderReturns } from "@/features/sales-order";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";

export function ReturnApprovalDetailsDialog({
  approval,
  onClose,
  trigger,
}: {
  approval: Approval;
  onClose: () => void;
  trigger: HTMLButtonElement | null;
}) {
  const query = useSalesOrderReturns(
    approval.salesOrderId ?? "",
    Boolean(approval.salesOrderId)
  );
  const request = query.data?.find((record) =>
    approval.stockReturnId
      ? record.id === approval.stockReturnId
      : record.approval_id === approval.id
  );
  const kind = request?.kind ?? approval.kind;
  const title = kind === "material_return" ? "Material Return" : "Sales Return";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
        finalFocus={() => trigger}
      >
        <DialogHeader className="pr-8">
          <DialogTitle>
            {title} request
            {request ? ` · ${request.return_number.toUpperCase()}` : ""}
          </DialogTitle>
          <DialogDescription>
            {formatApprovalOrderNumber(approval.salesOrderNumber)} · Requested
            by {approval.requestedByName} ·{" "}
            {formatApprovalDate(approval.requestedAt)}
          </DialogDescription>
        </DialogHeader>
        <dl>
          <ApprovalCustomerName salesOrderId={approval.salesOrderId} />
        </dl>
        {approval.reason && (
          <p className="wrap-break-word">{approval.reason}</p>
        )}
        {!approval.salesOrderId ? (
          <EmptyState title="No sales order linked to this request" />
        ) : query.isPending ? (
          <LoadingState label="Loading requested items…" />
        ) : query.isError ? (
          <ErrorState
            title="Could not load return details"
            description={userFacingApiMessage(query.error)}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => void query.refetch()}
            >
              Retry
            </Button>
          </ErrorState>
        ) : !request || request.lines.length === 0 ? (
          <EmptyState title="No return lines available for this request" />
        ) : (
          <div className="space-y-3">
            <div>
              <span className="text-muted-foreground">Return date </span>
              <time dateTime={request.return_date}>
                {formatApprovalDate(`${request.return_date}T00:00:00`)}
              </time>
            </div>
            {request.remarks && request.remarks !== approval.reason && (
              <p className="wrap-break-word">{request.remarks}</p>
            )}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Receiving facility</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead>Source document</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {request.lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>{line.item_name}</TableCell>
                      <TableCell>{line.facility_name}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatInventoryQtyForDisplay(line.qty)}
                        {line.uom ? ` ${line.uom}` : ""}
                      </TableCell>
                      <TableCell>
                        {line.source_document_number?.toUpperCase() ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
