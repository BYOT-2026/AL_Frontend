"use client";

import { ApprovalBreakdown } from "./approval-breakdown";
import { useState } from "react";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { RemarksTableCell } from "@/components/shared/remarks-table-cell";
import { TableActionsHead } from "@/components/shared/table-serial-column";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApprovalDetailsDialog } from "@/features/approval/components/approval-details-dialog";
import { ReturnApprovalDetailsDialog } from "@/features/approval/components/return-approval-details-dialog";
import { ApprovalApproveButton } from "@/features/approval/components/approval-approve-button";
import { canDecideApprovalRequest } from "@/features/approval/model/approval-decision";
import type { Approval } from "@/features/approval/model/approval.types";
import {
  formatApprovalDate,
  formatApprovalOrderNumber,
  formatApprovalType,
} from "@/features/approval/model/approval-display";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";

const TABLE_COLUMNS = 7;

export type ApprovalsScreenProps = {
  items: Approval[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  busyId?: string | null;
  currentUserId?: string | null;
  embedded?: boolean;
  onRetry?: () => void;
  onApprove: (approval: Approval, editPolicy?: "once" | "always") => void;
  onReject: (approval: Approval) => void;
};

function statusLabel(status: string): string {
  const token = status.trim().toLowerCase();
  if (token === "pending") return "Pending";
  if (token === "approved") return "Approved";
  if (token === "rejected") return "Rejected";
  return status.trim() || "—";
}

function statusTone(
  status: string
): "warning" | "success" | "danger" | "muted" {
  const token = status.trim().toLowerCase();
  if (token === "pending") return "warning";
  if (token === "approved") return "success";
  if (token === "rejected") return "danger";
  return "muted";
}

export function ApprovalsScreen({
  items,
  isLoading = false,
  isError = false,
  errorMessage,
  busyId = null,
  currentUserId = null,
  embedded = false,
  onRetry,
  onApprove,
  onReject,
}: ApprovalsScreenProps) {
  const [selected, setSelected] = useState<{
    approval: Approval;
    trigger: HTMLButtonElement | null;
  } | null>(null);
  const body = isError ? (
    <ErrorState title="Could not load approvals" description={errorMessage}>
      <Button type="button" variant="outline" onClick={onRetry}>
        Retry
      </Button>
    </ErrorState>
  ) : (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table className={ERP_DATA_TABLE_CLASS}>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Sales order</TableHead>
            <TableHead>Requested by</TableHead>
            <TableHead>Requested</TableHead>
            <TableHead className="text-left">Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableActionsHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={TABLE_COLUMNS}
                className={EMPTY_TABLE_CELL_CLASS}
              >
                Loading approvals…
              </TableCell>
            </TableRow>
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={TABLE_COLUMNS}>
                <EmptyState title="No approval requests" />
              </TableCell>
            </TableRow>
          ) : (
            items.map((row) => {
              const type = formatApprovalType(row.kind);
              const pending = row.status === "pending";
              const canDecide = canDecideApprovalRequest(row, currentUserId);
              const busy = busyId === row.id;
              return (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={(event) => {
                    if (
                      !(event.target instanceof Element) ||
                      event.target.closest("button, a, [role=menuitem]")
                    )
                      return;
                    setSelected({
                      approval: row,
                      trigger:
                        event.currentTarget.querySelector<HTMLButtonElement>(
                          "[data-approval-details]"
                        ),
                    });
                  }}
                >
                  <TableCell>
                    <button
                      type="button"
                      data-approval-details
                      aria-haspopup="dialog"
                      aria-label={`${type} request details`}
                      className="cursor-pointer rounded-sm font-medium"
                      onClick={(event) =>
                        setSelected({
                          approval: row,
                          trigger: event.currentTarget,
                        })
                      }
                    >
                      {type}
                    </button>
                  </TableCell>
                  <TableCell>
                    {formatApprovalOrderNumber(row.salesOrderNumber)}
                  </TableCell>
                  <TableCell>{row.requestedByName}</TableCell>
                  <TableCell>{formatApprovalDate(row.requestedAt)}</TableCell>
                  <RemarksTableCell remarks={row.reason} />
                  <TableCell>
                    <StatusBadge
                      status={statusLabel(row.status)}
                      tone={statusTone(row.status)}
                    />
                  </TableCell>
                  <TableCell>
                    {pending && canDecide ? (
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        {row.kind === "edit_access" ? (
                          <ApprovalApproveButton
                            disabled={busy}
                            onApprove={(editPolicy) =>
                              onApprove(row, editPolicy)
                            }
                          />
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            disabled={busy}
                            onClick={() => onApprove(row)}
                          >
                            Approve
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => onReject(row)}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : pending ? (
                      <span className="text-muted-foreground text-sm">
                        Waiting for a superior
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );

  const DetailsDialog =
    selected &&
    (selected.approval.stockReturnId ||
      selected.approval.kind === "sales_return" ||
      selected.approval.kind === "material_return")
      ? ReturnApprovalDetailsDialog
      : ApprovalDetailsDialog;
  const details = selected && (
    <DetailsDialog
      approval={selected.approval}
      trigger={selected.trigger}
      onClose={() => setSelected(null)}
    />
  );

  if (embedded) {
    return (
      <>
        {!isLoading && !isError && items.length > 0 && (
          <ApprovalBreakdown items={items} />
        )}
        {body}
        {details}
      </>
    );
  }

  return (
    <PageContainer>
      <ContentArea className="gap-6">
        {body}
        {details}
      </ContentArea>
    </PageContainer>
  );
}
