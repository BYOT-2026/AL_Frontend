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
import { SalesOrderFinalOrderDialog } from "@/features/sales-order/components/sales-order-final-order-dialog";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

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
}: {
  columns: string[];
  rows: LedgerRow[];
  loading: boolean;
  error: unknown;
  retry: () => void;
  offset: number;
  total: number;
  setOffset: (offset: number) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-md border">
        <Table className="text-xs [&_td]:px-3 [&_td]:py-2 [&_th]:h-9 [&_th]:px-3">
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className={cn(
                    "bg-muted/30",
                    numericColumns.has(column) && "text-right"
                  )}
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
                      <RemarksTableCell key={index} remarks={row.remarks} />
                    ) : (
                      <TableCell
                        key={index}
                        className={cn(
                          numericColumns.has(columns[index]) &&
                            "text-right tabular-nums",
                          emphasisColumns.has(columns[index]) &&
                            "font-semibold",
                          columns[index] === "ID" && "font-mono"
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
}: {
  referenceId: string;
  partyName?: string | null;
  facilityDirectory?: FacilityBreakdownDirectory;
}) {
  const [tab, setTab] = React.useState("quantity");
  const [offset, setOffset] = React.useState(0);
  const [finalOrderId, setFinalOrderId] = React.useState<string | null>(null);
  const quantity = useQuery({
    queryKey: createQueryKey("sales-ledgers", referenceId, "quantity", offset),
    queryFn: () => listQuantityLedger(referenceId, offset),
    enabled: tab === "quantity",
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
    queryKey: createQueryKey("sales-ledgers", referenceId, "billing", 0),
    queryFn: () => listBillingLedger(referenceId, 0),
  });
  const billing = useQuery({
    queryKey: createQueryKey("sales-ledgers", referenceId, "billing", offset),
    queryFn: () => listBillingLedger(referenceId, offset),
    enabled: tab === "billing",
  });
  const expenses = useQuery({
    queryKey: createQueryKey("sales-ledgers", referenceId, "expenses", offset),
    queryFn: () => listExpenseLedger(referenceId, offset),
    enabled: tab === "expenses",
  });
  const document = (entry: {
    entry_type: string;
    document_id: string;
    document_number: string;
  }) =>
    entry.entry_type === "final_order" ? (
      <Button
        size="sm"
        variant="link"
        className="h-6 px-0 font-mono text-xs"
        onClick={() => setFinalOrderId(entry.document_id)}
      >
        {entry.document_number.toUpperCase()}
      </Button>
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
          {balance.data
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
        <TabsContent value="quantity" className="mt-3">
          <LedgerTable
            {...props(quantity)}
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
                row.billed,
                row.net,
                row.unbilled,
              ],
            }))}
          />
        </TabsContent>
        <TabsContent value="billing" className="space-y-3">
          <LedgerTable
            {...props(billing)}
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
            rows={(billing.data?.items ?? []).map((row) => ({
              key: row.document_id,
              cells: [
                row.event_date,
                document(row),
                <div key="type" className="flex flex-wrap items-center gap-1">
                  <span className={cn("capitalize", STATUS_TONE.muted)}>
                    {docName(row.entry_type)}
                  </span>
                  <StatusBadge status={row.status} />
                </div>,
                row.particulars,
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
          <LedgerTable
            {...props(expenses)}
            columns={[
              "Date",
              "ID",
              "Category",
              "Particulars",
              "Amount",
              "Total",
            ]}
            rows={(expenses.data?.items ?? []).map((row) => ({
              key: row.id,
              remarks: row.remarks,
              cells: [
                row.expense_date,
                row.expense_number.toUpperCase(),
                <div
                  key="category"
                  className="flex flex-wrap items-center gap-1"
                >
                  <span className={cn("capitalize", STATUS_TONE.muted)}>
                    {docName(row.category)}
                  </span>
                  <StatusBadge status={row.status} />
                  <StatusBadge status={row.payment_status} />
                </div>,
                row.remarks,
                <span key="amount" className="text-destructive">
                  {money(row.amount)}
                </span>,
                row.running_total == null
                  ? "—"
                  : formatSalesMoney(row.running_total),
              ],
            }))}
          />
        </TabsContent>
      </Tabs>
      {finalOrderId && (
        <SalesOrderFinalOrderDialog
          id={finalOrderId}
          onClose={() => setFinalOrderId(null)}
          onSaved={async () => {
            await balance.refetch();
            await billing.refetch();
            await quantity.refetch();
          }}
        />
      )}
    </section>
  );
}
