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

export type FinalOrderDetailHeaderActionsProps = {
  status: string;
  busy?: boolean;
  saveDisabled?: boolean;
  onBack: () => void;
  onSave?: () => void;
  onSubmit?: () => void;
  onRecordPayment?: () => void;
  onRecordReturn?: () => void;
  onRecordExpense?: () => void;
};

export function FinalOrderDetailHeaderActions({
  status,
  busy = false,
  saveDisabled = false,
  onBack,
  onSave,
  onSubmit,
  onRecordPayment,
  onRecordReturn,
  onRecordExpense,
}: FinalOrderDetailHeaderActionsProps) {
  const isDraft = status === "draft";
  const showActions = Boolean(
    onRecordPayment || onRecordReturn || onRecordExpense
  );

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
      {showActions ? (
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
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {isDraft && onSave ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || saveDisabled}
          onClick={onSave}
        >
          Save
        </Button>
      ) : null}
      {isDraft && onSubmit ? (
        <Button
          type="button"
          variant="saveSubmit"
          size="sm"
          disabled={busy}
          onClick={onSubmit}
        >
          Submit
        </Button>
      ) : null}
    </div>
  );
}
