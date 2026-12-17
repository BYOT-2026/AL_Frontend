"use client";

import { ItemCombobox, type ItemComboboxGroup } from "@/components/erp/item-combobox";
import { Button } from "@/components/ui/button";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { cn } from "@/lib/utils";

export const QUOTATION_LINE_ITEM_ROW_LAYOUT = {
  row: "flex w-full min-w-0 items-center gap-2",
  combobox: "min-w-0 flex-1",
  editSlot: "h-8 w-24 shrink-0",
} as const;

function QuotationLineRequiredMark() {
  return <span className="text-destructive"> *</span>;
}

export function QuotationLineItemColumnHeader({
  label = "Item",
  reserveEditSlot = false,
  required = false,
}: {
  label?: string;
  reserveEditSlot?: boolean;
  required?: boolean;
}) {
  return (
    <div className={QUOTATION_LINE_ITEM_ROW_LAYOUT.row}>
      <div
        className={cn(
          QUOTATION_LINE_ITEM_ROW_LAYOUT.combobox,
          "text-left font-medium"
        )}
      >
        {label}
        {required ? <QuotationLineRequiredMark /> : null}
      </div>
      {reserveEditSlot ? (
        <div
          className={QUOTATION_LINE_ITEM_ROW_LAYOUT.editSlot}
          aria-hidden
        />
      ) : null}
    </div>
  );
}

export function QuotationLineItemSelect({
  value,
  onValueChange,
  groups,
  loading = false,
  onCreateMock,
  onEditLineItem,
  editDisabled = false,
  disabled = false,
  comboboxClassName,
  resolvedLabel,
  "aria-invalid": ariaInvalid,
}: {
  value: string;
  onValueChange: (value: string) => void;
  groups: ItemComboboxGroup[];
  loading?: boolean;
  onCreateMock?: () => void;
  onEditLineItem?: () => void;
  editDisabled?: boolean;
  disabled?: boolean;
  comboboxClassName?: string;
  resolvedLabel?: string;
  "aria-invalid"?: boolean;
}) {
  const catalogKey = value.trim();
  const catalogKind = parseCatalogItemKey(catalogKey)?.kind;
  const editLabel =
    catalogKind === "temp"
      ? "Edit Mock"
      : catalogKind === "item"
        ? "Edit Item"
        : "Edit Item";
  const canEditLineItem =
    Boolean(onEditLineItem) && catalogKey !== "" && !editDisabled;

  return (
    <div className={QUOTATION_LINE_ITEM_ROW_LAYOUT.row}>
      <ItemCombobox
        value={value}
        onValueChange={onValueChange}
        groups={groups}
        placeholder={loading ? "Loading items…" : "Select item"}
        className={cn(
          "h-8",
          QUOTATION_LINE_ITEM_ROW_LAYOUT.combobox,
          comboboxClassName
        )}
        onCreateOptional={disabled ? undefined : onCreateMock}
        createLabel="+ New Mock"
        disabled={disabled || loading}
        resolvedLabel={resolvedLabel}
        aria-invalid={ariaInvalid}
      />
      {onEditLineItem ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            QUOTATION_LINE_ITEM_ROW_LAYOUT.editSlot,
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