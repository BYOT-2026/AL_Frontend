"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  glassIamDialogFooterClassName,
  modalDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listBudgets, upsertBudget } from "@/features/budget/api/budget-api";
import {
  budgetMoneyDelta,
  formatBudgetDelta,
  formatBudgetMoney,
} from "@/features/budget/model/format-budget";
import { listUsers } from "@/features/users/api/list-users";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { DIALOG_FOCUS_SCROLL_CLASS } from "@/lib/status-styles";
import { createQueryKey } from "@/lib/query/query-keys";
import { cn } from "@/lib/utils";

/** White modal panels hide the default `border-input` field ring. */
const MODAL_FIELD_CLASS =
  "border-foreground/25 bg-background dark:border-input dark:bg-input/30";

async function listActiveUsers() {
  const items = [];
  let offset = 0;
  for (;;) {
    const page = await listUsers({ status: "active", limit: 100, offset });
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= page.total) return items;
    offset += page.items.length;
  }
}

export function BudgetAllocateDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [userId, setUserId] = React.useState("");
  const [amount, setAmount] = React.useState("");

  const usersQuery = useQuery({
    queryKey: createQueryKey("users", "list", {
      status: "active",
      scope: "budget",
    }),
    enabled: open,
    queryFn: listActiveUsers,
  });
  const budgetsQuery = useQuery({
    queryKey: createQueryKey("budgets", "list", { q: "" }),
    enabled: open,
    queryFn: () => listBudgets(),
  });

  const selectedUserName =
    (usersQuery.data ?? []).find((user) => user.id === userId)?.name ?? "";
  const existingBudget = (budgetsQuery.data ?? []).find(
    (budget) => budget.userId === userId
  );
  const currentAmount = userId
    ? (existingBudget?.allocatedAmount ?? "0.00")
    : "";
  const delta = userId ? budgetMoneyDelta(amount, currentAmount) : null;
  const canSave =
    Boolean(userId) &&
    amount.trim() !== "" &&
    delta !== null &&
    delta !== "0.00";

  const saveMutation = useMutation({
    mutationFn: upsertBudget,
    onSuccess: async () => {
      toast.success(existingBudget ? "Budget updated." : "Budget allocated.");
      setUserId("");
      setAmount("");
      onOpenChange(false);
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: (error) => {
      toast.error("Could not save budget", {
        description: userFacingApiMessage(error),
      });
    },
  });

  const deltaToneClass =
    delta === null || delta === "0.00"
      ? "text-muted-foreground"
      : delta.startsWith("-")
        ? "font-medium text-destructive"
        : "font-medium text-status-success";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setUserId("");
          setAmount("");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className={modalDialogContentClassName("sm:max-w-xl")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Allocate budget</DialogTitle>
        </DialogHeader>
        <form
          id="allocate-budget-form"
          className={cn("grid gap-4", DIALOG_FOCUS_SCROLL_CLASS)}
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSave) return;
            saveMutation.mutate({
              userId,
              allocatedAmount: amount.trim(),
              reason: existingBudget
                ? "Active budget amount revised"
                : "Active budget allocated",
            });
          }}
        >
          <FormField htmlFor="allocate-budget-user" label="User" required>
            <Select
              value={userId}
              onValueChange={(value) => {
                setUserId(value ?? "");
                setAmount("");
              }}
            >
              <SelectTrigger
                id="allocate-budget-user"
                className={cn("w-full", MODAL_FIELD_CLASS)}
              >
                <SelectValue placeholder="Select user">
                  {selectedUserName || null}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" className="w-(--anchor-width)">
                {(usersQuery.data ?? []).map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField htmlFor="allocate-budget-current" label="Current budget">
              <Input
                id="allocate-budget-current"
                className={cn(MODAL_FIELD_CLASS, "tabular-nums")}
                value={userId ? formatBudgetMoney(currentAmount) : "—"}
                readOnly
                tabIndex={-1}
              />
            </FormField>
            <FormField
              htmlFor="allocate-budget-amount"
              label="Revised budget"
              required
            >
              <Input
                id="allocate-budget-amount"
                className={cn(MODAL_FIELD_CLASS, "tabular-nums")}
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </FormField>
            <FormField htmlFor="allocate-budget-delta" label="Delta">
              <div
                id="allocate-budget-delta"
                className={cn(
                  "flex h-8 items-center rounded-lg border px-2.5 text-sm tabular-nums",
                  MODAL_FIELD_CLASS,
                  deltaToneClass
                )}
                aria-live="polite"
                aria-atomic="true"
              >
                {formatBudgetDelta(delta)}
              </div>
            </FormField>
          </div>
        </form>
        <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
          <Button
            type="button"
            variant="outline"
            disabled={saveMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="allocate-budget-form"
            variant="saveSubmit"
            disabled={saveMutation.isPending || !canSave}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
