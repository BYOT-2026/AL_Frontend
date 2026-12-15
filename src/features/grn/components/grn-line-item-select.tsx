"use client";

import * as React from "react";

import { ItemCombobox, type ItemComboboxGroup } from "@/components/erp/item-combobox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GRN_LINE_ITEM_ROW_LAYOUT = {
  row: "flex w-full min-w-0 items-center gap-2",
  combobox: "min-w-0 flex-1",
  editSlot: "h-8 w-24 shrink-0",
} as const;

export function GrnLineItemColumnHeader({
  label,
  required = false,
  reserveEditSlot = false,
}: {
  label: React.ReactNode;
  required?: boolean;
  reserveEditSlot?: boolean;
}) {
  return (
    <div className={GRN_LINE_ITEM_ROW_LAYOUT.row}>
      <div className={cn(GRN_LINE_ITEM_ROW_LAYOUT.combobox, "text-left")}>
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </div>
      {reserveEditSlot ? (
        <div className={GRN_LINE_ITEM_ROW_LAYOUT.editSlot} aria-hidden />
      ) : null}
    </div>
  );
}

export function GrnLineItemSelect({
  value,
  onValueChange,
  groups,
  placeholder,
  onCreateItem,
  onEditLineItem,
  editDisabled = false,
  invalid = false,
}: {
  value: string;
  onValueChange: (value: string) => void;
  groups: ItemComboboxGroup[];
  placeholder?: string;
  onCreateItem?: () => void;
  onEditLineItem?: () => void;
  editDisabled?: boolean;
  invalid?: boolean;
}) {
  const itemId = value.trim();
  const canEditLineItem =
    Boolean(onEditLineItem) && itemId !== "" && !editDisabled;

  return (
    <div className={GRN_LINE_ITEM_ROW_LAYOUT.row}>
      <ItemCombobox
        value={value}
        onValueChange={onValueChange}
        groups={groups}
        placeholder={placeholder ?? "Search items…"}
        className={cn(
          "h-8",
          GRN_LINE_ITEM_ROW_LAYOUT.combobox,
          invalid && "border-destructive"
        )}
        onCreateOptional={onCreateItem}
        createLabel="+ New Item"
      />
      {onEditLineItem ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            GRN_LINE_ITEM_ROW_LAYOUT.editSlot,
            "justify-center px-2 text-xs whitespace-nowrap sm:text-sm"
          )}
          disabled={!canEditLineItem}
          onClick={onEditLineItem}
        >
          Edit Item
        </Button>
      ) : null}
    </div>
  );
}