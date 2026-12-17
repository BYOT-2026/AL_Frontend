"use client";

import Link from "next/link";

import { TableActionsHead } from "@/components/shared/table-serial-column";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { QuotationStatusBadge } from "@/features/quotation/components/quotation-status-badge";
import {
  formatQuotationNumberForDisplay,
  isQuotationDraftStatus,
} from "@/features/quotation/model/format-quotation-status";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";
import { sellingQuotationDetailRoute } from "@/lib/routes/master-routes";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const QUOTATION_TABLE_COLUMNS = 6;

const QUOTATION_ROW_ACTION_LINK_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

type QuotationsScreenProps = {
  items: QuotationListItemModel[];
  total: number;
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
};

export function QuotationsScreen({
  items,
  total,
  isLoading,
  error,
  onRetry,
}: QuotationsScreenProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
          {total} quotation{total === 1 ? "" : "s"}
        </p>
      </div>

      {error ? (
        <ErrorState title="Could not load quotations" description="Try again.">
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </ErrorState>
      ) : (
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}>
          <Table className={ERP_DATA_TABLE_CLASS}>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Customer / lead</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Sales executive</TableHead>
                <TableActionsHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={QUOTATION_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    Loading quotations…
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={QUOTATION_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    No quotations yet — create one to start selling
                  </TableCell>
                </TableRow>
              ) : (
                items.map((row) => {
                  const numberLabel = formatQuotationNumberForDisplay(
                    row.quotationNumber
                  );

                  return (
                    <TableRow key={row.id}>
                      <TableCell
                        className="max-w-[12rem] truncate font-medium uppercase"
                        title={numberLabel}
                      >
                        {numberLabel}
                      </TableCell>
                      <TableCell>
                        <QuotationStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell>
                        {row.customerName ?? row.leadName ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {row.mobileNumber?.trim() || "—"}
                      </TableCell>
                      <TableCell className="max-w-[10rem] truncate">
                        {row.salesExecutiveName ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={sellingQuotationDetailRoute(row.id)}
                          className={QUOTATION_ROW_ACTION_LINK_CLASS}
                        >
                          {isQuotationDraftStatus(row.status) ? "Edit" : "View"}
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}