"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  recordSalesExpense,
  recordSalesPayment,
} from "@/features/sales-order/api/record-sales-order-action";
import {
  saleFinanceFormSchema,
  type SaleFinanceForm,
} from "@/features/sales-order/model/sales-order-record-actions";
import { salesDateToday } from "@/features/sales-order/model/sales-fulfillment";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

export function SalesOrderFinanceDialog({
  action,
  order,
  onClose,
  onSaved,
}: {
  action: "payment" | "expense";
  order: SalesOrderDetail;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const payment = action === "payment";
  const title = payment ? "Record Payment" : "Record Expense";
  const [error, setError] = useState("");
  const form = useForm<SaleFinanceForm>({
    resolver: zodResolver(saleFinanceFormSchema),
    defaultValues: {
      amount: "",
      date: salesDateToday(),
      category: "",
      reference: "",
      remarks: "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const submit = form.handleSubmit(async (values) => {
    setError("");
    try {
      if (payment) {
        await recordSalesPayment(order.referenceId, {
          tx_type: "payment",
          sales_order_id: order.id,
          amount: values.amount,
          tx_date: values.date,
          mode: values.category,
          reference_note: values.reference || null,
          remarks: values.remarks || null,
        });
      } else {
        await recordSalesExpense(order.referenceId, {
          sales_order_id: order.id,
          category: values.category,
          amount: values.amount,
          expense_date: values.date,
          remarks: values.remarks || null,
        });
      }
    } catch (failure) {
      setError(userFacingApiMessage(failure));
      return;
    }
    onClose();
    await onSaved(payment ? "Payment recorded." : "Expense recorded.");
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {order.salesOrderNumber.toUpperCase()} ·{" "}
            {order.customerName ?? order.refName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Date"
              htmlFor="record-date"
              required
              error={errors.date?.message}
            >
              <Input
                id="record-date"
                type="date"
                aria-invalid={Boolean(errors.date)}
                {...form.register("date")}
              />
            </FormField>
            <FormField
              label="Amount (₹)"
              htmlFor="record-amount"
              required
              error={errors.amount?.message}
            >
              <Input
                id="record-amount"
                inputMode="decimal"
                aria-invalid={Boolean(errors.amount)}
                {...form.register("amount")}
              />
            </FormField>
          </div>
          <FormField
            label={payment ? "Payment mode" : "Expense category"}
            htmlFor="record-category"
            required
            error={errors.category?.message}
          >
            <Input
              id="record-category"
              placeholder={
                payment
                  ? "Cash, UPI, bank transfer…"
                  : "Transport, installation…"
              }
              aria-invalid={Boolean(errors.category)}
              {...form.register("category")}
            />
          </FormField>
          {payment && (
            <FormField
              label="Payment reference"
              htmlFor="record-reference"
              error={errors.reference?.message}
            >
              <Input id="record-reference" {...form.register("reference")} />
            </FormField>
          )}
          <FormField
            label="Remarks"
            htmlFor="record-remarks"
            error={errors.remarks?.message}
          >
            <Textarea id="record-remarks" {...form.register("remarks")} />
          </FormField>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : title}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
