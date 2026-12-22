"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import {
  slipIsUnbilled,
  type SlipDetail,
} from "@/features/sales-order/model/sales-fulfillment";
import {
  slipFacilityColumns,
  type SlipKnownFacility,
} from "@/features/sales-order/model/sales-slip-create";
import {
  salesSlipKindLabel,
  salesSlipStatusLabel,
} from "@/features/sales-order/model/sales-slip-display";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { sumInventoryQtyStrings } from "@/lib/inventory/inventory-qty-math";
import { STATUS_TONE } from "@/lib/status-styles";

function allocationQty(
  allocations: readonly { facility_id: string; qty: string }[],
  facilityId: string
): string {
  return formatInventoryQtyForDisplay(
    allocations.find((row) => row.facility_id === facilityId)?.qty ?? "0"
  );
}

function displayQty(qty: string | null | undefined): string {
  return formatInventoryQtyForDisplay(qty ?? "0");
}

export function SalesOrderSlipViewDialog({
  slip,
  facilities,
  canReviewBilling,
  loading = false,
  errorMessage = null,
  onRetry,
  onReviewBilling,
  onClose,
}: {
  slip: SlipDetail | null;
  facilities?: readonly SlipKnownFacility[];
  canReviewBilling: boolean;
  loading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onReviewBilling?: () => void;
  onClose: () => void;
}) {
  const extraFacilities = (slip?.lines ?? []).flatMap((line) => [
    ...line.allocations.map((row) => ({
      id: row.facility_id,
      name: row.facility_name,
    })),
    ...line.accessories.map((row) => ({
      id: row.facility_id,
      name: row.facility_name,
    })),
  ]);
  const columns = slipFacilityColumns(
    undefined,
    [],
    [...(facilities ?? []), ...extraFacilities]
  );
  const goods = slip?.lines.filter((line) => line.line_kind === "goods") ?? [];
  const services =
    slip?.lines.filter((line) => line.line_kind === "service") ?? [];
  const issuedLabel = slip?.kind === "sample" ? "Total Sample Qty" : "Issued";
  const byFacility = Object.fromEntries(
    columns.map((column) => {
      const parts = (slip?.lines ?? []).flatMap((line) => [
        line.allocations.find((row) => row.facility_id === column.facilityId)
          ?.qty ?? "0",
        ...line.accessories
          .filter((accessory) => accessory.facility_id === column.facilityId)
          .map((accessory) => accessory.qty),
      ]);
      return [
        column.facilityId,
        displayQty(sumInventoryQtyStrings(parts) ?? "0"),
      ];
    })
  );
  const totalQty = displayQty(
    sumInventoryQtyStrings((slip?.lines ?? []).map((line) => line.qty)) ?? "0"
  );
  const showReview =
    slip !== null &&
    canReviewBilling &&
    slipIsUnbilled(slip) &&
    Boolean(onReviewBilling);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="border-border/60 bg-background/85 max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto border p-0 backdrop-blur-xl sm:max-w-[calc(100vw-2rem)] xl:max-w-6xl">
        <DialogTitle className="sr-only">
          {slip
            ? `${salesSlipKindLabel(slip.kind)} ${formatSalesOrderNumberForDisplay(slip.slip_number)}`
            : "Sales slip"}
        </DialogTitle>
        <div className="min-w-0 space-y-4 p-5">
          <div className="border-border/50 flex flex-wrap items-center justify-between gap-3 border-b pr-8 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">
                  {slip
                    ? formatSalesOrderNumberForDisplay(slip.slip_number)
                    : "Sales slip"}
                </h3>
                {slip?.kind === "regular" && (
                  <Badge className={STATUS_TONE.indigo}>Regular Slip</Badge>
                )}
                {slip && (
                  <StatusBadge
                    status={salesSlipStatusLabel(slip.status)}
                    compact
                    className="inline-flex h-5 !py-0"
                  />
                )}
              </div>
              <p className="text-muted-foreground text-xs">
                {slip
                  ? `${slip.lines.length} selected ${
                      slip.lines.length === 1 ? "item" : "items"
                    } · Viewing recorded stock allocations${
                      slip.kind === "sample" && slip.expected_return_date
                        ? ` · Follow-up: ${slip.expected_return_date}`
                        : ""
                    }`
                  : "Loading recorded stock allocations"}
              </p>
            </div>
          </div>
          {loading && (
            <p className="text-muted-foreground text-sm">Loading slip…</p>
          )}
          {errorMessage && (
            <p role="alert" className="text-destructive text-sm">
              {errorMessage}{" "}
              {onRetry && (
                <Button size="sm" variant="outline" onClick={onRetry}>
                  Retry slip
                </Button>
              )}
            </p>
          )}
          {slip && !loading && !errorMessage && (
            <div className="border-border/60 overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="w-10 text-center" />
                    <TableHead className="w-56 max-w-[240px]">
                      Item Name
                    </TableHead>
                    {columns.map((column) => (
                      <TableHead
                        key={column.facilityId}
                        className="w-32 text-center"
                      >
                        {column.facilityName}
                      </TableHead>
                    ))}
                    <TableHead className="w-28 text-center">
                      {issuedLabel}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {goods.map((line, index) => (
                    <TableRow
                      key={line.id}
                      className="border-border/60 hover:bg-foreground/[0.02]"
                    >
                      <TableCell className="text-muted-foreground text-center text-xs tabular-nums">
                        {index + 1}
                      </TableCell>
                      <TableCell className="text-xs font-medium">
                        {line.item_name}{" "}
                        <span className="text-muted-foreground font-normal">
                          · {line.uom}
                        </span>
                        {line.returned_qty !== "0" &&
                          line.returned_qty !== "0.000" && (
                            <span className="text-muted-foreground block">
                              Returned: {displayQty(line.returned_qty)}
                            </span>
                          )}
                      </TableCell>
                      {columns.map((column) => (
                        <TableCell
                          key={column.facilityId}
                          className="text-center text-xs font-medium tabular-nums"
                        >
                          {allocationQty(line.allocations, column.facilityId)}
                        </TableCell>
                      ))}
                      <TableCell className="text-center text-xs font-semibold tabular-nums">
                        {displayQty(line.qty)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {services.map((line) => (
                    <React.Fragment key={line.id}>
                      <TableRow className="border-border/60 hover:bg-transparent">
                        <TableCell
                          colSpan={2 + columns.length + 1}
                          className="p-3"
                        >
                          <h4 className="text-xs font-semibold">
                            {line.item_name} · Service
                          </h4>
                          {line.no_accessories_used && (
                            <p className="text-muted-foreground text-xs">
                              No accessories used
                            </p>
                          )}
                        </TableCell>
                      </TableRow>
                      {line.accessories.length > 0 && (
                        <TableRow className="border-border/60 hover:bg-transparent">
                          <TableHead />
                          <TableHead className="pl-6">Accessory Name</TableHead>
                          {columns.map((column) => (
                            <TableHead
                              key={column.facilityId}
                              className="text-center"
                            >
                              {column.facilityName}
                            </TableHead>
                          ))}
                          <TableHead className="text-center">
                            {slip.kind === "dc" ? "Issued" : "Total Issue Qty"}
                          </TableHead>
                        </TableRow>
                      )}
                      {[
                        ...new Map(
                          line.accessories.map((accessory) => [
                            accessory.item_id,
                            accessory.item_id,
                          ])
                        ).keys(),
                      ].map((accessoryId) => {
                        const rows = line.accessories.filter(
                          (accessory) => accessory.item_id === accessoryId
                        );
                        const first = rows[0];
                        if (!first) return null;
                        const qtyByFacility = Object.fromEntries(
                          rows.map((row) => [
                            row.facility_id,
                            displayQty(row.qty),
                          ])
                        );
                        const total = displayQty(
                          sumInventoryQtyStrings(rows.map((row) => row.qty)) ??
                            "0"
                        );
                        return (
                          <TableRow
                            key={`${line.id}-${accessoryId}`}
                            className="border-border/60"
                          >
                            <TableCell />
                            <TableCell className="pl-6 text-xs font-medium">
                              {first.item_name}{" "}
                              <span className="text-muted-foreground font-normal">
                                · {first.uom ?? "—"}
                              </span>
                            </TableCell>
                            {columns.map((column) => (
                              <TableCell
                                key={column.facilityId}
                                className="text-center text-xs font-medium tabular-nums"
                              >
                                {qtyByFacility[column.facilityId] ??
                                  displayQty("0")}
                              </TableCell>
                            ))}
                            <TableCell className="text-center text-xs font-semibold tabular-nums">
                              {total}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {slip?.remarks && (
            <p className="text-muted-foreground text-xs">{slip.remarks}</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-xs tabular-nums">
              {slip &&
                columns.map((column) => (
                  <span key={column.facilityId}>
                    {column.facilityName}:{" "}
                    <strong className="text-foreground">
                      {byFacility[column.facilityId] ?? "0"}
                    </strong>
                  </span>
                ))}
              {slip && (
                <>
                  <span>
                    Total Qty:{" "}
                    <strong className="text-foreground">{totalQty}</strong>
                  </span>
                  <span>
                    Items:{" "}
                    <strong className="text-foreground">
                      {slip.lines.length}
                    </strong>
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {showReview && (
                <Button
                  type="button"
                  size="sm"
                  variant="saveSubmit"
                  className="h-8 text-xs"
                  onClick={onReviewBilling}
                >
                  Review Billing
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={onClose}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
