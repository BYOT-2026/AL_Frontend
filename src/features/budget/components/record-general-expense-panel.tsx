"use client";

import { X } from "lucide-react";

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
import { GeneralExpenseCategorySelect } from "@/features/budget/components/general-expense-category-select";
import type { BudgetCard } from "@/features/budget/model/budget.types";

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

export function RecordGeneralExpensePanel({
  canManage,
  budgets,
  userId,
  date,
  category,
  amount,
  remarks,
  pending,
  onUserIdChange,
  onDateChange,
  onCategoryChange,
  onAmountChange,
  onRemarksChange,
  onClose,
  onSubmit,
}: {
  canManage: boolean;
  budgets: BudgetCard[];
  userId: string;
  date: string;
  category: string;
  amount: string;
  remarks: string;
  pending: boolean;
  onUserIdChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onRemarksChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const selectedUserName =
    budgets.find((budget) => budget.userId === userId)?.userName ?? "";

  function submit() {
    if (!userId || !amount.trim() || !category.trim()) return;
    onSubmit();
  }

  return (
    <section
      aria-labelledby="budget-form-title"
      className="border-border/60 bg-background/35 space-y-4 rounded-lg border p-6 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="budget-form-title" className="text-sm font-semibold">
            Record general expense
          </h2>
          <Badge variant="outline" className="text-xs">
            General
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close Record general expense"
          className="text-muted-foreground hover:text-foreground size-7"
        >
          <X className="size-4" />
        </Button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {canManage ? (
                  <TableHead className="w-40 text-left">User</TableHead>
                ) : null}
                <TableHead className="w-40">Date</TableHead>
                <TableHead className="w-44 text-left">Category</TableHead>
                <TableHead className="w-36">Amount (₹)</TableHead>
                <TableHead className="min-w-48 text-left">Remarks</TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                {canManage ? (
                  <TableCell>
                    <Select
                      value={userId}
                      onValueChange={(value) => onUserIdChange(value ?? "")}
                    >
                      <SelectTrigger
                        aria-label="User"
                        className={`${FIELD_CLASS} w-full`}
                      >
                        <SelectValue placeholder="Select user">
                          {selectedUserName || null}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent
                        align="start"
                        className="w-(--anchor-width)"
                      >
                        {budgets.map((budget) => (
                          <SelectItem key={budget.userId} value={budget.userId}>
                            {budget.userName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                ) : null}
                <TableCell>
                  <DatePicker
                    date={parseIsoDate(date)}
                    onChange={(next) => {
                      if (next) onDateChange(isoDate(next));
                    }}
                    aria-label="Date"
                    calendarLabel="Choose date"
                    className="text-xs md:text-xs"
                  />
                </TableCell>
                <TableCell>
                  <GeneralExpenseCategorySelect
                    id="expense-category"
                    value={category}
                    onValueChange={onCategoryChange}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    aria-label="Amount (₹)"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amount}
                    onChange={(event) => onAmountChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submit();
                      }
                    }}
                    className={`${FIELD_CLASS} tabular-nums`}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    aria-label="Remarks"
                    placeholder="Remarks"
                    value={remarks}
                    onChange={(event) => onRemarksChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submit();
                      }
                    }}
                    className={FIELD_CLASS}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={pending}
                    className="h-8 gap-1 px-2.5 text-xs"
                  >
                    {pending ? "Saving…" : "Record"}
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </form>
    </section>
  );
}
