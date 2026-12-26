"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import {
  withKnownFacilities,
  type FacilityBreakdownDirectory,
} from "@/lib/inventory/facility-breakdown";
import { FacilityQuantityPopover } from "./facility-quantity-popover";
import { FinalOrderLedgerIdPopover } from "./final-order-ledger-id-popover";
import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import {
  quantityLedgerEntryBadgeClass,
  quantityLedgerEntryLabel,
} from "@/features/sales-order/model/sales-slip-display";
import { StatusBadge } from "@/components/ui/status-badge";
import { RemarksTableCell } from "@/components/shared/remarks-table-cell";
import {
  listBillingLedger,
  listExpenseLedger,
  listQuantityLedger,
} from "@/features/sales-order/api/list-sales-order-ledgers";
import { SalesOrderFinancePanel } from "@/features/sales-order/components/sales-order-finance-panel";
import { SalesOrderReturnPanel } from "@/features/sales-order/components/sales-order-return-panel";
import type { SalesOrderRecordAction } from "@/features/sales-order/model/sales-order-record-actions";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { billingLedgerParticulars } from "@/features/sales-order/model/billing-ledger-particulars";
import {
  billingLedgerRowVisible,
  billingLedgerTypeLabel,
} from "@/features/sales-order/model/billing-ledger-display";

const numericColumns = new Set([
  "Issued",
  "Returned",
  "Billed",
  "Net",
  "Unbilled",
  "Money In",
  "Money Out",
  "Adjustments",
  "Balance",
  "Amount",
  "Total",
]);
const emphasisColumns = new Set(["Net", "Unbilled", "Balance", "Total"]);

function money(value: string | null | undefined) {
  return value == null || /^-?0+(?:\.0+)?$/.test(value)
    ? "—"
    : formatSalesMoney(value);
}

type LedgerRow = {
  key: string;
  cells: React.ReactNode[];
  remarks?: string | null;
};

function LedgerTable({
  columns,
  rows,
  loading,
  error,
  retry,
  offset,
  total,
  setOffset,
  align = "amounts-right",
}: {
  columns: string[];
  rows: LedgerRow[];
  loading: boolean;
  error: unknown;
  retry: () => void;
  offset: number;
  total: number;
  setOffset: (offset: number) => void;
  align?: "amounts-right" | "quantity" | "billing" | "expenses";
}) {
  const columnAlign = (column: string) => {
    if (align === "quantity") {
      return column === "Date" || column === "Item Name"
        ? "text-left"
        : "text-center";
    }
    if (align === "billing") {
      if (column === "Date" || column === "ID" || column === "Particulars") {
        return "text-left";
      }
      return numericColumns.has(column) ? "text-right" : "text-center";
    }
    if (align === "expenses") {
      if (column === "Date" || column === "ID" || column === "Particulars") {
        return "text-left";
      }
      if (column === "Category" || column === "Status") return "text-center";
      return numericColumns.has(column) ? "text-right" : undefined;
    }
    return numericColumns.has(column) ? "text-right" : undefined;
  };
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-md border">
        <Table className="text-xs [&_td]:px-3 [&_td]:py-2 [&_th]:h-9 [&_th]:px-3">
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className={cn("bg-muted/30", columnAlign(column))}
                >
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading || error || rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-muted-foreground py-8 text-center"
                >
                  {loading ? (
                    "Loading ledger…"
                  ) : error ? (
                    <div role="alert" className="space-y-2">
                      <p>{userFacingApiMessage(error)}</p>
                      <Button size="sm" variant="outline" onClick={retry}>
                        Retry
                      </Button>
                    </div>
                  ) : (
                    "No ledger entries yet."
                  )}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.key}>
                  {row.cells.map((cell, index) =>
                    columns[index] === "Particulars" &&
                    row.remarks !== undefined ? (
                      <RemarksTableCell
                        key={index}
                        remarks={row.remarks}
                        cellClassName={columnAlign(columns[index])}
                      />
                    ) : (
                      <TableCell
                        key={index}
                        className={cn(
                          columnAlign(columns[index]),
                          numericColumns.has(columns[index]) && "tabular-nums",
                          emphasisColumns.has(columns[index]) &&
                            "font-semibold",
                          columns[index] === "ID" && "font-mono",
                          columns[index] === "Particulars" &&
                            "whitespace-normal"
                        )}
                      >
                        {cell ?? "—"}
                      </TableCell>
                    )
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {(total > 20 || offset > 0) && (
        <div className="text-muted-foreground flex items-center justify-between text-xs">
          <span>{total} records</span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - 20))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={offset + 20 >= total}
              onClick={() => setOffset(offset + 20)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

const docName = (value: string) => value.replaceAll("_", " ");
export function SalesOrderLedgersTab({
  referenceId,
  partyName,
  facilityDirectory,
  order,
  recordAction,
  onCloseRecord,
  onRecorded,
  documentLabel = "Sales Order",
  stageId,
  bypassSalesReturnApproval,
  bypassRefundApproval,
}: {
  referenceId: string | null;
  partyName?: string | null;
  facilityDirectory?: FacilityBreakdownDirectory;
  order?: SalesOrderDetail;
  recordAction?: SalesOrderRecordAction | null;
  onCloseRecord?: () => void;
  onRecorded?: (message: string) => Promise<void>;
  documentLabel?: string;
  stageId?: string | null;
  bypassSalesReturnApproval?: boolean;
  bypassRefundApproval?: boolean;
}) {
  const [tab, setTab] = React.useState(
    recordAction === "payment"
      ? "billing"
      : recordAction === "expense"
        ? "expenses"
        : "quantity"
  );
  const [offset, setOffset] = React.useState(0);
  const quantity = useQuery({
    queryKey: createQueryKey(
      "sales-ledgers",
      referenceId ?? "unsaved",
      "quantity",
      offset
    ),
    queryFn: () => listQuantityLedger(referenceId ?? "", offset),
    enabled: Boolean(referenceId) && tab === "quantity",
  });
  const breakdownDirectory = withKnownFacilities(
    facilityDirectory,
    (quantity.data?.items ?? []).flatMap((row) =>
      row.facilities.map((facility) => ({
        id: facility.facility_id,
        name: facility.facility_name,
      }))
    )
  );
  const balance = useQuery({
    queryKey: createQueryKey(
      "sales-ledgers",
      referenceId ?? "unsaved",
      "billing",
      0
    ),
    queryFn: () => listBillingLedger(referenceId ?? "", 0),
    enabled: Boolean(referenceId),
  });
  const billing = useQuery({
    queryKey: createQueryKey(
      "sales-ledgers",
      referenceId ?? "unsaved",
      "billing",
      offset
    ),
    queryFn: () => listBillingLedger(referenceId ?? "", offset),
    enabled: Boolean(referenceId) && tab === "billing",
  });
  const expenses = useQuery({
    queryKey: createQueryKey(
      "sales-ledgers",
      referenceId ?? "unsaved",
      "expenses",
      offset
    ),
    queryFn: () => listExpenseLedger(referenceId ?? "", offset),
    enabled: Boolean(referenceId) && tab === "expenses",
  });
  const document = (entry: {
    entry_type: string;
    document_id: string;
    document_number: string;
    tally_invoice_no?: string | null;
  }) =>
    entry.entry_type === "final_order" ? (
      <FinalOrderLedgerIdPopover
        finalOrderId={entry.document_id}
        finalOrderNumber={entry.document_number}
        tallyInvoiceNo={entry.tally_invoice_no}
      />
    ) : (
      entry.document_number.toUpperCase()
    );
  const props = (query: {
    isLoading: boolean;
    error: unknown;
    refetch: () => Promise<unknown>;
    data?: { total: number };
  }) => ({
    loading: query.isLoading,
    error: query.error,
    retry: () => void query.refetch(),
    total: query.data?.total ?? 0,
    offset,
    setOffset,
  });
  return (
    <section className="border-border/60 bg-background/35 min-w-0 space-y-4 rounded-lg border p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Ledgers</h3>
          <p className="text-muted-foreground text-xs">
            Quantity and consolidated billing &amp; payment ledgers
            {partyName ? ` for ${partyName}` : ""}
          </p>
        </div>
        <span className="bg-muted rounded-md px-3 py-1.5 text-xs font-semibold tabular-nums">
          Net Balance:{" "}
          {!referenceId
            ? formatSalesMoney("0.00")
            : balance.data
              ? formatSalesMoney(balance.data.net_balance)
              : balance.isError
                ? "Unavailable"
                : "…"}
        </span>
      </div>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value);
          setOffset(0);
        }}
      >
        <TabsList variant="line">
          <TabsTrigger value="quantity">Quantity</TabsTrigger>
          <TabsTrigger value="billing">Billing & Payments</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>
        <TabsContent value="quantity" className="mt-3 space-y-4">
          {recordAction === "return" &&
            order &&
            onCloseRecord &&
            onRecorded && (
              <SalesOrderReturnPanel
                order={order}
                bypassApproval={bypassSalesReturnApproval}
                directory={breakdownDirectory}
                onClose={onCloseRecord}
                onSaved={onRecorded}
              />
            )}
          <LedgerTable
            {...props(quantity)}
            align="quantity"
            columns={[
              "Date",
              "ID",
              "Item Name",
              "Type",
              "Issued",
              "Returned",
              "Billed",
              "Net",
              "Unbilled",
            ]}
            rows={(quantity.data?.items ?? []).map((row) => ({
              key: `${row.document_id}-${row.item_id}-${row.entry_type}`,
              cells: [
                row.event_date,
                document(row),
                row.item_name,
                <span
                  key="type"
                  className={quantityLedgerEntryBadgeClass(row.entry_type)}
                >
                  {quantityLedgerEntryLabel(row.entry_type)}
                </span>,
                <FacilityQuantityPopover
                  key="issued"
                  label="Issued"
                  value={row.issued}
                  facilities={row.facilities.map((f) => ({
                    ...f,
                    qty: f.issued,
                  }))}
                  tone="info"
                  directory={breakdownDirectory}
                />,
                <FacilityQuantityPopover
                  key="returned"
                  label="Returned"
                  value={row.returned}
                  facilities={row.facilities.map((f) => ({
                    ...f,
                    qty: f.returned,
                  }))}
                  tone="warning"
                  directory={breakdownDirectory}
                />,
                formatInventoryQtyForDisplay(row.billed),
                formatInventoryQtyForDisplay(row.net),
                formatInventoryQtyForDisplay(row.unbilled),
              ],
            }))}
          />
        </TabsContent>
        <TabsContent value="billing" className="space-y-3">
          {recordAction === "payment" &&
            referenceId &&
            onCloseRecord &&
            onRecorded && (
              <SalesOrderFinancePanel
                action="payment"
                bypassRefundApproval={bypassRefundApproval}
                referenceId={referenceId}
                salesOrderId={order?.id}
                documentLabel={documentLabel}
                onClose={onCloseRecord}
                onSaved={onRecorded}
              />
            )}
          <LedgerTable
            {...props(billing)}
            align="billing"
            columns={[
              "Date",
              "ID",
              "Type",
              "Particulars",
              "Billed",
              "Money In",
              "Money Out",
              "Adjustments",
              "Balance",
            ]}
            rows={(billing.data?.items ?? [])
              .filter(billingLedgerRowVisible)
              .map((row) => ({
                key: row.document_id,
                cells: [
                  row.event_date,
                  document(row),
                  <span
                    key="type"
                    className={cn("capitalize", STATUS_TONE.muted)}
                  >
                    {billingLedgerTypeLabel(row.entry_type)}
                  </span>,
                  billingLedgerParticulars(row),
                  money(row.billed),
                  <span
                    key="in"
                    className="text-[var(--status-success-fg)] dark:text-[var(--status-success-fg-dark)]"
                  >
                    {money(row.money_in)}
                  </span>,
                  <span key="out" className="text-destructive">
                    {money(row.money_out)}
                  </span>,
                  <span
                    key="adjust"
                    className="text-[var(--status-warning-fg)] dark:text-[var(--status-warning-fg-dark)]"
                  >
                    {money(row.adjustment)}
                  </span>,
                  row.balance == null ? "—" : formatSalesMoney(row.balance),
                ],
              }))}
          />
        </TabsContent>
        <TabsContent value="expenses" className="space-y-3">
          {recordAction === "expense" &&
            referenceId &&
            onCloseRecord &&
            onRecorded && (
              <SalesOrderFinancePanel
                action="expense"
                referenceId={referenceId}
                salesOrderId={order?.id}
                documentLabel={documentLabel}
                stageId={stageId}
                onClose={onCloseRecord}
                onSaved={onRecorded}
              />
            )}
          <LedgerTable
            {...props(expenses)}
            align="expenses"
            columns={[
              "Date",
              "ID",
              "Category",
              "Particulars",
              "Amount",
              "Total",
              "Status",
            ]}
            rows={(expenses.data?.items ?? []).map((row) => ({
              key: row.id,
              remarks: row.remarks,
              cells: [
                row.expense_date,
                row.expense_number.toUpperCase(),
                <div
                  key="category"
                  className="flex flex-wrap items-center justify-center gap-1"
                >
                  <span className={cn("capitalize", STATUS_TONE.muted)}>
                    {docName(row.category)}
                  </span>
                  {row.status === "cancelled" ? (
                    <StatusBadge status="Cancelled" />
                  ) : null}
                </div>,
                row.remarks,
                <span key="amount" className="text-destructive">
                  {money(row.amount)}
                </span>,
                row.running_total == null
                  ? "—"
                  : formatSalesMoney(row.running_total),
                <StatusBadge
                  key="payment"
                  status={row.payment_status === "paid" ? "Paid" : "Unpaid"}
                />,
              ],
            }))}
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}
