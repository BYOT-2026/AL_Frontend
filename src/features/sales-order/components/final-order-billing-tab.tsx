"use client";

import * as React from "react";
import { CheckCircle2, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { finalOrderBillingLineGstRate } from "@/features/sales-order/model/final-order-billing-gst";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import { formatSalesOrderDate } from "@/features/sales-order/model/format-sales-order-status";
import type { FinalOrderDetail } from "@/features/sales-order/model/sales-fulfillment";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { lineGstBreakdownForDisplay } from "@/lib/pricing/gst-breakdown-display";
import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

function parseIsoDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return new Date(`${value}T00:00:00`);
}

function isoDate(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

export function FinalOrderBillingTab({
  detail,
  tallyNumber,
  tallyDate,
  busy,
  error,
  dirty,
  onTallyNumberChange,
  onTallyDateChange,
  onTag,
}: {
  detail: FinalOrderDetail;
  tallyNumber: string;
  tallyDate: string;
  busy: boolean;
  error: string;
  dirty: boolean;
  onTallyNumberChange: (value: string) => void;
  onTallyDateChange: (value: string) => void;
  onTag: () => void;
}) {
  const locked = busy || detail.status === "submitted";
  const mappedInvoice = detail.tally_invoice_no?.trim() ?? "";
  const showTotal =
    detail.billing_lines.length > 0 || Boolean(detail.total_amount);
  const [enableGstBreakdown, setEnableGstBreakdown] = React.useState(false);
  const columnCount = enableGstBreakdown ? 7 : 5;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div className="flex min-h-8 flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <Checkbox
            id="final-order-enable-gst-breakdown"
            checked={enableGstBreakdown}
            onCheckedChange={(checked) =>
              setEnableGstBreakdown(checked === true)
            }
          />
          <Label htmlFor="final-order-enable-gst-breakdown" className="text-sm">
            Enable GST Breakdown
          </Label>
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-row">
        <div className="border-border/60 bg-background/35 min-w-0 flex-1 overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>UOM</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                {enableGstBreakdown ? (
                  <>
                    <TableHead className="text-right">GST rate</TableHead>
                    <TableHead className="text-right">GST value</TableHead>
                  </>
                ) : null}
                <TableHead className="text-right">Amount (incl. GST)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.billing_lines.map((line, index) => {
                const gstBreakdown = enableGstBreakdown
                  ? lineGstBreakdownForDisplay(
                      line.line_total,
                      finalOrderBillingLineGstRate(line, detail.lines)
                    )
                  : null;
                return (
                  <TableRow key={`${line.item_id}-${index}`}>
                    <TableCell>{line.item_name}</TableCell>
                    <TableCell>{line.uom || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {line.is_service
                        ? "—"
                        : formatInventoryQtyForDisplay(line.qty)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatSalesMoney(line.unit_price)}
                    </TableCell>
                    {gstBreakdown ? (
                      <>
                        <TableCell className="text-right tabular-nums">
                          {gstBreakdown.gstRate}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {gstBreakdown.gstValue}
                        </TableCell>
                      </>
                    ) : null}
                    <TableCell className="text-right tabular-nums">
                      {formatSalesMoney(line.line_total)}
                    </TableCell>
                  </TableRow>
                );
              })}
              {detail.billing_lines.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columnCount}
                    className="text-muted-foreground py-6 text-center"
                  >
                    No billing items recorded.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
            {showTotal ? (
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={enableGstBreakdown ? 6 : 4}>
                    Total (incl. GST)
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatSalesMoney(detail.total_amount)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
        </div>

        <aside className="w-full space-y-4 lg:w-72 lg:shrink-0">
          <form
            className="border-border/60 bg-background/35 space-y-5 rounded-lg border p-6 backdrop-blur-md"
            onSubmit={(event) => {
              event.preventDefault();
              if (!locked) onTag();
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText
                  className="text-muted-foreground size-4"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold">Tally Mapper</h3>
                  <p className="text-muted-foreground text-xs">
                    {detail.status === "submitted"
                      ? "Invoice details are locked after invoicing."
                      : "Tag the invoice number created in Tally for this Final Order."}
                  </p>
                </div>
              </div>
              {mappedInvoice ? (
                <Badge className={cn("gap-1", STATUS_TONE.success)}>
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {mappedInvoice}
                </Badge>
              ) : (
                <Badge variant="secondary">Not Mapped</Badge>
              )}
            </div>

            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="tally-invoice-number">
                  Tally Invoice Number{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="tally-invoice-number"
                  placeholder="e.g. TALLY/2026-27/001"
                  value={tallyNumber}
                  readOnly={locked}
                  onChange={(event) => onTallyNumberChange(event.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tally-invoice-date">Tally Invoice Date</Label>
                {detail.status === "submitted" ? (
                  <Input
                    id="tally-invoice-date"
                    value={
                      detail.tally_invoice_date
                        ? formatSalesOrderDate(detail.tally_invoice_date)
                        : "—"
                    }
                    readOnly
                  />
                ) : (
                  <DatePicker
                    id="tally-invoice-date"
                    date={parseIsoDate(tallyDate)}
                    disabled={busy}
                    onChange={(next) => {
                      if (next) onTallyDateChange(isoDate(next));
                    }}
                    aria-label="Tally invoice date"
                    calendarLabel="Choose Tally invoice date"
                  />
                )}
              </div>
            </div>

            {error ? (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            ) : null}

            {detail.status === "draft" ? (
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={busy || !dirty || !tallyNumber.trim() || !tallyDate}
                >
                  Tag Tally Invoice
                </Button>
              </div>
            ) : mappedInvoice ? (
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Tagged {mappedInvoice}
              </p>
            ) : null}
          </form>
        </aside>
      </div>
    </div>
  );
}
