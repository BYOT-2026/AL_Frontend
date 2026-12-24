"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type SalesOrderDetailHeaderActionsProps = {
  status: string;
  busy?: boolean;
  showRequestEditAccess: boolean;
  showSave?: boolean;
  saveDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onBack: () => void;
  onRequestEditAccess: () => void;
  onSave?: () => void;
  onExpressBill?: () => void;
  expressDisabled?: boolean;
  onRecordPayment?: () => void;
  onRecordReturn?: () => void;
  onRecordExpense?: () => void;
};

export function SalesOrderDetailHeaderActions({
  status,
  busy = false,
  showRequestEditAccess,
  showSave = false,
  saveDisabled = false,
  onConfirm,
  onCancel,
  onBack,
  onRequestEditAccess,
  onSave,
  onExpressBill,
  expressDisabled = false,
  onRecordPayment,
  onRecordReturn,
  onRecordExpense,
}: SalesOrderDetailHeaderActionsProps) {
  return (
    <div className="flex w-full min-w-0 flex-wrap justify-end gap-2 md:w-auto">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={onBack}
      >
        Back
      </Button>
      {(showRequestEditAccess ||
        onRecordPayment ||
        onRecordReturn ||
        onRecordExpense ||
        status === "draft" ||
        status === "confirmed") && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                className="gap-1.5"
              />
            }
          >
            Actions
            <ChevronDown className="size-4 opacity-50" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-max">
            <DropdownMenuGroup>
              {showRequestEditAccess && (
                <DropdownMenuItem onClick={onRequestEditAccess}>
                  Request Edit Access
                </DropdownMenuItem>
              )}
              {onRecordPayment && (
                <DropdownMenuItem onClick={onRecordPayment}>
                  Record Payment
                </DropdownMenuItem>
              )}
              {onRecordReturn && (
                <DropdownMenuItem onClick={onRecordReturn}>
                  Record Return
                </DropdownMenuItem>
              )}
              {onRecordExpense && (
                <DropdownMenuItem onClick={onRecordExpense}>
                  Record Expense
                </DropdownMenuItem>
              )}
              {(status === "draft" || status === "confirmed") && (
                <DropdownMenuItem
                  onClick={onCancel}
                  className="text-destructive"
                >
                  Cancel
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {showSave ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || saveDisabled}
          onClick={onSave}
        >
          Save as draft
        </Button>
      ) : null}
      {status === "draft" ? (
        <Button
          type="button"
          variant="saveSubmit"
          size="sm"
          disabled={busy}
          onClick={onConfirm}
        >
          Confirm SO
        </Button>
      ) : null}
      {onExpressBill && (
        <Button
          type="button"
          variant="saveSubmit"
          size="sm"
          disabled={busy || expressDisabled}
          onClick={onExpressBill}
        >
          Express Bill
        </Button>
      )}
    </div>
  );
}
