"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getFinalOrder,
  mapFinalOrderTally,
  submitFinalOrder,
} from "@/features/sales-order/api/sales-fulfillment";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

export function SalesOrderFinalOrderDialog({
  id,
  onClose,
  onSaved,
}: {
  id: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const key = createQueryKey("final-orders", "detail", id);
  const query = useQuery({ queryKey: key, queryFn: () => getFinalOrder(id) });
  const client = useQueryClient();
  const [number, setNumber] = React.useState<string | null>(null);
  const [date, setDate] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const detail = query.data;
  const invoiceNumber = number ?? detail?.tally_invoice_no ?? "";
  const invoiceDate = date ?? detail?.tally_invoice_date ?? "";
  const dirty =
    invoiceNumber !== (detail?.tally_invoice_no ?? "") ||
    invoiceDate !== (detail?.tally_invoice_date ?? "");
  const run = async (submit: boolean) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const saved = submit
        ? await submitFinalOrder(id)
        : await mapFinalOrderTally(id, {
            tally_invoice_no: invoiceNumber.trim(),
            tally_invoice_date: invoiceDate,
          });
      client.setQueryData(key, saved);
      setNumber(null);
      setDate(null);
      await onSaved();
    } catch (failure) {
      setError(userFacingApiMessage(failure));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {detail?.final_order_number ?? "Final Order"}
          </DialogTitle>
          <DialogDescription>
            {detail?.status === "submitted"
              ? "Submitted final order"
              : "Review charges and map the Tally invoice."}
          </DialogDescription>
        </DialogHeader>
        {query.isLoading && <p>Loading final order…</p>}
        {query.isError && (
          <p role="alert" className="text-destructive">
            {userFacingApiMessage(query.error)}{" "}
            <Button variant="outline" onClick={() => void query.refetch()}>
              Retry
            </Button>
          </p>
        )}
        {detail && (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="p-2 text-left">Item</th>
                    <th className="p-2 text-right">Qty</th>
                    <th className="p-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.billing_lines.map((line, index) => (
                    <tr key={`${line.item_id}-${index}`} className="border-t">
                      <td className="p-2">{line.item_name}</td>
                      <td className="p-2 text-right">{line.qty}</td>
                      <td className="p-2 text-right">{line.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{detail.total_amount}</span>
            </div>
            <fieldset
              className="grid gap-3 sm:grid-cols-2"
              disabled={busy || detail.status === "submitted"}
            >
              <Label className="flex flex-col items-start gap-2">
                Tally invoice number
                <Input
                  value={invoiceNumber}
                  onChange={(event) => setNumber(event.target.value)}
                />
              </Label>
              <Label className="flex flex-col items-start gap-2">
                Tally invoice date
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(event) => setDate(event.target.value)}
                />
              </Label>
            </fieldset>
          </div>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            Close
          </Button>
          {detail?.status === "draft" && (
            <>
              <Button
                variant="outline"
                disabled={
                  busy || !dirty || !invoiceNumber.trim() || !invoiceDate
                }
                onClick={() => void run(false)}
              >
                Tag Tally Invoice
              </Button>
              <Button
                disabled={
                  busy ||
                  dirty ||
                  !detail.tally_invoice_no ||
                  !detail.tally_invoice_date
                }
                onClick={() => void run(true)}
              >
                Submit
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
