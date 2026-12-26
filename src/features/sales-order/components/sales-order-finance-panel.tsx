"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listSalesTransactions,
  pendingCreditNoteLabel,
  pendingCreditNotesForOrder,
} from "@/features/sales-order/api/list-sales-transactions";
import {
  recordSalesExpense,
  recordSalesPayment,
} from "@/features/sales-order/api/record-sales-order-action";
import { salesDateToday } from "@/features/sales-order/model/sales-fulfillment";
import { ExpenseCategorySelect } from "@/features/sales-order/components/expense-category-select";
import { SalesRequestReviewDialog } from "@/features/sales-order/components/sales-request-review-dialog";
import { saleFinanceFormSchema } from "@/features/sales-order/model/sales-order-record-actions";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { useSettingDropdownOptions } from "@/features/settings";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { DEFAULT_EXPENSE_CATEGORY_VALUES } from "@/lib/settings/expense-categories-setting";

const FIELD_CLASS = "border-border/60 bg-background/40 h-8 text-xs md:text-xs";

function isoDate(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function resolveExpenseCategory(
  options: readonly string[] | undefined,
  selected: string | null
): string {
  const trimmedSelected = selected?.trim() ?? "";
  if (trimmedSelected !== "") return trimmedSelected;
  if (!options || options.length === 0) return "";
  const preferred = DEFAULT_EXPENSE_CATEGORY_VALUES[0];
  return options.includes(preferred) ? preferred : options[0];
}

export function SalesOrderFinancePanel({
  action,
  order,
  referenceId,
  salesOrderId,
  documentLabel = "Sales Order",
  stageId,
  bypassRefundApproval = false,
  onClose,
  onSaved,
}: {
  action: "payment" | "expense";
  order?: Pick<SalesOrderDetail, "id" | "referenceId"> | null;
  referenceId?: string | null;
  salesOrderId?: string | null;
  documentLabel?: string;
  stageId?: string | null;
  bypassRefundApproval?: boolean;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const payment = action === "payment";
  const resolvedReferenceId = (referenceId ?? order?.referenceId ?? "").trim();
  const resolvedSalesOrderId = (salesOrderId ?? order?.id ?? "").trim() || null;
  const allowsSalesOrderFlows = Boolean(resolvedSalesOrderId);
  const [flow, setFlow] = useState<"money_in" | "money_out" | "adjustment">(
    "money_in"
  );
  const effectiveFlow = allowsSalesOrderFlows ? flow : "money_in";
  const [categoryOverride, setCategoryOverride] = useState<string | null>(null);
  const [date, setDate] = useState(salesDateToday());
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [pendingCreditNoteId, setPendingCreditNoteId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refundReview, setRefundReview] = useState<{
    amount: string;
    date: string;
    notes: string;
  } | null>(null);
  const typeLabel =
    effectiveFlow === "money_in"
      ? "Received"
      : effectiveFlow === "money_out"
        ? "Refund"
        : "Credit Note";
  const refundRequest =
    payment && effectiveFlow === "money_out" && !bypassRefundApproval;
  const transactions = useQuery({
    queryKey: createQueryKey("sales-transactions", resolvedReferenceId),
    queryFn: () => listSalesTransactions(resolvedReferenceId),
    enabled: payment && allowsSalesOrderFlows,
  });
  const pendingNotes = pendingCreditNotesForOrder(
    transactions.data ?? [],
    resolvedSalesOrderId ?? ""
  );
  const selectedPendingNote = pendingNotes.find(
    (note) => note.id === pendingCreditNoteId
  );
  const expenseCategoriesQuery = useSettingDropdownOptions(
    DROPDOWN_SETTING_TYPE.expenseCategories,
    { enabled: !payment }
  );
  const expenseCategories = expenseCategoriesQuery.data;
  const category = resolveExpenseCategory(expenseCategories, categoryOverride);

  const add = async () => {
    setError("");
    const parsed = saleFinanceFormSchema.safeParse({
      amount,
      date,
      category: payment ? typeLabel : category,
      reference: notes,
      remarks: notes,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the entry.");
      return;
    }
    if (!payment) {
      if (expenseCategoriesQuery.isLoading) {
        setError("Wait for sale expense categories to load.");
        return;
      }
      if (expenseCategoriesQuery.isError) {
        setError("Could not load sale expense categories.");
        return;
      }
      if (!category) {
        setError("Select or add a sale expense category.");
        return;
      }
    }
    if (payment && effectiveFlow === "adjustment") {
      if (transactions.isLoading) {
        setError("Wait for the sales returns to load.");
        return;
      }
      if (!selectedPendingNote) {
        setError("Select the sales return for this credit note.");
        return;
      }
    }
    if (payment && effectiveFlow === "money_out") {
      const entry = {
        amount: parsed.data.amount,
        date: parsed.data.date,
        notes: parsed.data.reference,
      };
      if (bypassRefundApproval) await confirmRefund(entry);
      else setRefundReview(entry);
      return;
    }
    setBusy(true);
    try {
      if (payment) {
        await recordSalesPayment(resolvedReferenceId, {
          tx_type: effectiveFlow === "adjustment" ? "credit_note" : "payment",
          sales_order_id: resolvedSalesOrderId,
          amount: parsed.data.amount,
          tx_date: parsed.data.date,
          mode: typeLabel,
          reference_note: parsed.data.reference || null,
          remarks: parsed.data.remarks || null,
          pending_credit_note_id:
            effectiveFlow === "adjustment"
              ? (selectedPendingNote?.id ?? null)
              : null,
        });
      } else {
        await recordSalesExpense(resolvedReferenceId, {
          sales_order_id: resolvedSalesOrderId,
          category: parsed.data.category,
          amount: parsed.data.amount,
          expense_date: parsed.data.date,
          remarks: parsed.data.remarks || null,
          stage: stageId?.trim() ? stageId.trim() : null,
        });
      }
    } catch (failure) {
      setError(userFacingApiMessage(failure));
      setBusy(false);
      return;
    }
    setAmount("");
    setNotes("");
    setPendingCreditNoteId("");
    setRefundReview(null);
    setBusy(false);
    await onSaved(
      payment
        ? effectiveFlow === "money_in"
          ? "Payment recorded."
          : effectiveFlow === "money_out"
            ? "Refund requested."
            : "Credit note recorded."
        : "Expense recorded."
    );
  };

  const confirmRefund = async (entry: {
    amount: string;
    date: string;
    notes: string;
  }) => {
    setBusy(true);
    setError("");
    let status: string | undefined;
    try {
      const result = await recordSalesPayment(resolvedReferenceId, {
        tx_type: "refund",
        sales_order_id: resolvedSalesOrderId,
        amount: entry.amount,
        tx_date: entry.date,
        mode: "Refund",
        reference_note: entry.notes || null,
        remarks: entry.notes || null,
        pending_credit_note_id: null,
      });
      status = result?.status;
    } catch (failure) {
      setError(userFacingApiMessage(failure));
      setRefundReview(null);
      setBusy(false);
      return;
    }
    setAmount("");
    setNotes("");
    setRefundReview(null);
    setBusy(false);
    await onSaved(
      status === "finalized"
        ? "Refund recorded."
        : status === "pending"
          ? "Refund requested."
          : "Refund saved."
    );
  };

  return (
    <div className="border-border/60 bg-background/35 space-y-4 rounded-lg border p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">
            {payment ? "Record Payment" : "Record Expenses"}
          </h3>
          <Badge variant="outline" className="text-[10px]">
            {documentLabel}
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={
            payment ? "Close Record Payment" : "Close Record Expenses"
          }
          className="text-muted-foreground hover:text-foreground size-7"
        >
          <X className="size-4" />
        </Button>
      </div>
      {error && (
        <p
          role="alert"
          className="border-destructive/50 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
        >
          {error}
        </p>
      )}
      {payment && effectiveFlow === "adjustment" && (
        <div className="space-y-2">
          <label htmlFor="pending-sales-return" className="text-sm font-medium">
            Sales Return
          </label>
          {transactions.isLoading ? (
            <p className="text-muted-foreground text-sm">
              Loading sales returns…
            </p>
          ) : pendingNotes.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              A credit note can only be entered against a sales return. Record
              and approve a sales return first.
            </p>
          ) : (
            <Select
              value={selectedPendingNote?.id ?? ""}
              onValueChange={(value) => {
                if (value) setPendingCreditNoteId(value);
              }}
            >
              <SelectTrigger
                id="pending-sales-return"
                aria-label="Sales return"
                className={`${FIELD_CLASS} w-full sm:w-80`}
              >
                <SelectValue placeholder="Select the sales return">
                  {selectedPendingNote
                    ? pendingCreditNoteLabel(selectedPendingNote)
                    : ""}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {pendingNotes.map((note) => (
                  <SelectItem key={note.id} value={note.id}>
                    {pendingCreditNoteLabel(note)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {payment ? (
                <>
                  <TableHead className="w-36">Flow</TableHead>
                  <TableHead className="w-32">Type</TableHead>
                </>
              ) : (
                <TableHead className="w-36">Category</TableHead>
              )}
              <TableHead className="w-40">Date</TableHead>
              <TableHead className="w-36">Amount (₹)</TableHead>
              <TableHead className="min-w-48">
                {payment ? "Reference / Notes" : "Particulars / Notes"}
              </TableHead>
              <TableHead className="w-24 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              {payment ? (
                <>
                  <TableCell>
                    <Select
                      value={effectiveFlow}
                      onValueChange={(value) => {
                        if (
                          value === "money_in" ||
                          value === "money_out" ||
                          value === "adjustment"
                        ) {
                          setFlow(value);
                          setPendingCreditNoteId("");
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label="Flow"
                        className={`${FIELD_CLASS} w-full`}
                      >
                        <SelectValue>
                          {effectiveFlow === "money_out"
                            ? "Money Out"
                            : effectiveFlow === "adjustment"
                              ? "Adjustment"
                              : "Money In"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="money_in">
                          <span className="flex items-center gap-1.5">
                            <ArrowDownLeft className="size-3.5 text-[var(--status-success-fg)]" />
                            Money In
                          </span>
                        </SelectItem>
                        {allowsSalesOrderFlows ? (
                          <SelectItem value="money_out">
                            <span className="flex items-center gap-1.5">
                              <ArrowUpRight className="text-destructive size-3.5" />
                              Money Out
                            </span>
                          </SelectItem>
                        ) : null}
                        {allowsSalesOrderFlows ? (
                          <SelectItem value="adjustment">
                            <span className="flex items-center gap-1.5">
                              <SlidersHorizontal className="size-3.5 text-[var(--status-warning-fg)]" />
                              Adjustment
                            </span>
                          </SelectItem>
                        ) : null}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={typeLabel} disabled>
                      <SelectTrigger
                        aria-label="Type"
                        className={`${FIELD_CLASS} w-full`}
                      >
                        <SelectValue>{typeLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={typeLabel}>{typeLabel}</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </>
              ) : (
                <TableCell>
                  <ExpenseCategorySelect
                    id="expense-category"
                    value={category}
                    disabled={
                      expenseCategoriesQuery.isLoading ||
                      expenseCategoriesQuery.isError
                    }
                    onValueChange={setCategoryOverride}
                  />
                </TableCell>
              )}
              <TableCell>
                <DatePicker
                  date={parseIsoDate(date)}
                  onChange={(next) => {
                    if (next) setDate(isoDate(next));
                  }}
                  aria-label="Date"
                  calendarLabel="Choose date"
                  className="text-xs md:text-xs"
                />
              </TableCell>
              <TableCell>
                <Input
                  aria-label="Amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void add();
                    }
                  }}
                  className={`${FIELD_CLASS} tabular-nums`}
                />
              </TableCell>
              <TableCell>
                <Input
                  aria-label={payment ? "Reference or notes" : "Particulars"}
                  placeholder={
                    payment
                      ? "UTR, reference, or notes..."
                      : "Bill #, description, or notes..."
                  }
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className={FIELD_CLASS}
                />
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  size="sm"
                  disabled={busy}
                  onClick={() => void add()}
                  className="h-8 gap-1 px-2.5 text-xs"
                >
                  {busy
                    ? refundRequest
                      ? "Requesting…"
                      : "Saving…"
                    : refundRequest
                      ? "Request"
                      : "Record"}
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <SalesRequestReviewDialog
        open={refundReview !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setRefundReview(null);
        }}
        title="Review refund"
        summary="This refund will wait for approval."
        details={
          refundReview
            ? [
                {
                  label: "Amount",
                  value: formatSalesMoney(refundReview.amount),
                },
                { label: "Date", value: refundReview.date },
                { label: "Reference", value: refundReview.notes || "—" },
              ]
            : []
        }
        busy={busy}
        onConfirm={() => {
          if (!refundReview) return;
          void confirmRefund(refundReview);
        }}
      />
    </div>
  );
}
