"use client";

import * as React from "react";

import { ItemCombobox, type ItemComboboxGroup } from "@/components/erp/item-combobox";
import { Button } from "@/components/ui/button";
import { parseCatalogItemKey } from "@/features/enquiry/model/enquiry-form.schema";
import { cn } from "@/lib/utils";

/** Keeps the requirements table Item header aligned with the combobox, not the edit button. */
export const ENQUIRY_LINE_ITEM_ROW_LAYOUT = {
  row: "flex w-full min-w-0 items-center gap-2",
  combobox: "min-w-0 flex-1",
  editSlot: "h-8 w-24 shrink-0",
} as const;

export function EnquiryLineItemColumnHeader({
  label = "Item",
  reserveEditSlot = false,
}: {
  label?: string;
  reserveEditSlot?: boolean;
}) {
  return (
    <div className={ENQUIRY_LINE_ITEM_ROW_LAYOUT.row}>
      <div
        className={cn(
          ENQUIRY_LINE_ITEM_ROW_LAYOUT.combobox,
          "text-center font-medium"
        )}
      >
        {label}
      </div>
      {reserveEditSlot ? (
        <div
          className={ENQUIRY_LINE_ITEM_ROW_LAYOUT.editSlot}
          aria-hidden
        />
      ) : null}
    </div>
  );
}

export function EnquiryLineItemSelect({
  value,
  onValueChange,
  groups,
  loading = false,
  placeholderWhenEmpty,
  placeholderWhenUnmatched,
  onCreateMock,
  onEditLineItem,
  editDisabled = false,
  disabled = false,
}: {
  value: string;
  onValueChange: (value: string) => void;
  groups: ItemComboboxGroup[];
  loading?: boolean;
  placeholderWhenEmpty?: string;
  placeholderWhenUnmatched?: string;
  onCreateMock?: () => void;
  onEditLineItem?: () => void;
  editDisabled?: boolean;
  disabled?: boolean;
}) {
  const catalogKey = value.trim();
  const catalogKind = parseCatalogItemKey(catalogKey).kind;
  const editLabel =
    catalogKind === "temp"
      ? "Edit Mock"
      : catalogKind === "item"
        ? "Edit Item"
        : "Edit Item";
  const canEditLineItem =
    Boolean(onEditLineItem) && catalogKey !== "" && !editDisabled;

  const placeholder = loading
    ? "Loading items…"
    : placeholderWhenUnmatched && !catalogKey
      ? placeholderWhenUnmatched
      : (placeholderWhenEmpty ?? "Search items…");

  return (
    <div className={ENQUIRY_LINE_ITEM_ROW_LAYOUT.row}>
      <ItemCombobox
        value={value}
        onValueChange={onValueChange}
        groups={groups}
        placeholder={placeholder}
        className={cn("h-8", ENQUIRY_LINE_ITEM_ROW_LAYOUT.combobox)}
        onCreateOptional={disabled ? undefined : onCreateMock}
        createLabel="+ New Mock"
        disabled={disabled}
      />
      {onEditLineItem ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            ENQUIRY_LINE_ITEM_ROW_LAYOUT.editSlot,
            "justify-center px-2 text-xs whitespace-nowrap sm:text-sm"
          )}
          disabled={!canEditLineItem}
          onClick={onEditLineItem}
        >
          {editLabel}
        </Button>
      ) : null}
    </div>
  );
}