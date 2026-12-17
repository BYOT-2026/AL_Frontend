"use client";

import * as React from "react";
import { ChevronsUpDown, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatItemComboboxDetailLine,
  itemComboboxOptionSearchValue,
  type ItemComboboxGroup,
  type ItemComboboxOption,
} from "@/components/erp/item-combobox";
import { dropdownGroupSectionStyles } from "@/lib/ui/dropdown-group-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { QuotationServiceItemFormValues } from "@/features/quotation/model/quotation-form.schema";
import { sanitizeQuotationLineQtyInput } from "@/features/quotation/model/quotation-form.schema";
import {
  quotationServiceItemCatalogKeys,
  removeQuotationServiceItem,
  toggleQuotationServiceItemCatalogKey,
  updateQuotationServiceItemQty,
} from "@/features/quotation/model/quotation-service-items";
import { QUOTATION_LINE_ITEM_ROW_LAYOUT } from "@/features/quotation/components/quotation-line-item-select";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { cn } from "@/lib/utils";

const ACCESSORIES_TRIGGER_CLASS =
  "border-border/60 !bg-background/35 h-8 w-full min-w-0 max-w-full justify-between px-2.5 text-sm font-normal";

function optionLabel(
  catalogKey: string,
  options: readonly ItemComboboxOption[]
): string {
  return (
    options.find((option) => option.id === catalogKey)?.itemName ?? catalogKey
  );
}

function accessoriesTriggerLabel(
  value: readonly QuotationServiceItemFormValues[],
  options: readonly ItemComboboxOption[]
): string {
  const rows = value.filter((row) => row.catalogItemKey.trim());
  if (rows.length === 0) return "Tag accessories…";
  if (rows.length === 1) {
    return optionLabel(rows[0]!.catalogItemKey, options);
  }
  return `${rows.length} accessories`;
}

export type QuotationLineAccessoriesSelectProps = {
  value: readonly QuotationServiceItemFormValues[];
  onValueChange: (value: QuotationServiceItemFormValues[]) => void;
  optionGroups: ItemComboboxGroup[];
  disabled?: boolean;
  className?: string;
  onCreateMock?: () => void;
  onEditCatalogKey?: (catalogKey: string) => void;
  "aria-invalid"?: boolean;
};

/** Browse / Selected picker for service line accessories (with per-item qty). */
export function QuotationLineAccessoriesSelect({
  value,
  onValueChange,
  optionGroups,
  disabled = false,
  className,
  onCreateMock,
  onEditCatalogKey,
  "aria-invalid": ariaInvalid,
}: QuotationLineAccessoriesSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState("browse");

  const allOptions = React.useMemo(
    () => optionGroups.flatMap((group) => group.items),
    [optionGroups]
  );

  const selectedKeys = quotationServiceItemCatalogKeys(value);
  const selectedCount = selectedKeys.length;
  const isEmptySelection = selectedCount === 0;
  const triggerLabel = accessoriesTriggerLabel(value, allOptions);
  const hasBrowseOptions = allOptions.length > 0;

  const toggleKey = React.useCallback(
    (catalogKey: string) => {
      onValueChange(toggleQuotationServiceItemCatalogKey(value, catalogKey));
    },
    [onValueChange, value]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant={isEmptySelection ? "default" : "outline"}
            role="combobox"
            aria-expanded={open}
            aria-label={triggerLabel}
            aria-invalid={ariaInvalid}
            disabled={disabled}
            className={cn(
              "h-8 w-full min-w-0 max-w-full justify-between px-2.5 text-sm",
              isEmptySelection
                ? "font-medium"
                : cn(ACCESSORIES_TRIGGER_CLASS, "font-normal"),
              ariaInvalid &&
                "border-destructive ring-3 ring-destructive/20 dark:ring-destructive/40",
              className
            )}
          />
        }
      >
        <span className="truncate" aria-hidden>
          {triggerLabel}
        </span>
        <ChevronsUpDown
          className={cn(
            "ml-2 size-3.5 shrink-0",
            isEmptySelection ? "opacity-80" : "opacity-50"
          )}
          aria-hidden
        />
      </PopoverTrigger>
      <PopoverContent
        align="center"
        sideOffset={4}
        className="border-border/60 surface-portal w-[min(100vw-2rem,26rem)] overflow-hidden rounded-lg p-0 shadow-xl"
      >
        <PopoverTitle className="sr-only">Tag accessories</PopoverTitle>
        <Tabs
          value={tab}
          onValueChange={setTab}
          className="gap-0"
        >
          <TabsList className="h-8 w-full rounded-none border-b bg-transparent p-1">
            <TabsTrigger value="browse" className="flex-1 text-xs">
              Browse
            </TabsTrigger>
            <TabsTrigger value="selected" className="flex-1 text-xs">
              Selected
              {selectedCount > 0 ? ` (${selectedCount})` : ""}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="browse" className="m-0 p-0">
            {!hasBrowseOptions ? (
              <p className="text-muted-foreground px-3 py-3 text-sm">
                No accessories in catalog.
              </p>
            ) : (
              <Command className="rounded-none bg-transparent">
                <CommandInput placeholder="Search accessories…" />
                <CommandList className="relative isolate max-h-56 overflow-y-auto overscroll-contain p-1">
                  <CommandEmpty>No accessories found.</CommandEmpty>
                  {optionGroups
                    .filter((group) => group.items.length > 0)
                    .map((group, groupIndex) => {
                      const section = dropdownGroupSectionStyles(
                        group.label,
                        groupIndex
                      );
                      return (
                        <CommandGroup
                          key={group.label}
                          heading={group.label}
                          className={section.commandGroupClassName}
                        >
                            {group.items.map((option) => {
                              const detailLine =
                                formatItemComboboxDetailLine(option);
                              return (
                                <CommandItem
                                  key={option.id}
                                  value={`${group.label} ${itemComboboxOptionSearchValue(option)}`}
                                  selected={selectedKeys.includes(option.id)}
                                  onSelect={() => toggleKey(option.id)}
                                  className="items-start py-2 [&>span:first-child]:overflow-visible [&>span:first-child]:whitespace-normal"
                                >
                                  <div className="flex min-w-0 flex-col gap-0.5">
                                    <span className="text-sm font-medium">
                                      {option.itemName}
                                    </span>
                                    {detailLine ? (
                                      <span className="text-muted-foreground text-xs">
                                        {detailLine}
                                      </span>
                                    ) : null}
                                  </div>
                                </CommandItem>
                              );
                            })}
                        </CommandGroup>
                      );
                    })}
                </CommandList>
              </Command>
            )}
            {onCreateMock && !disabled ? (
              <div className="border-border/60 border-t p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-primary hover:text-primary h-8 w-full justify-start gap-1.5 px-2 text-sm font-medium"
                  onClick={() => {
                    setOpen(false);
                    onCreateMock();
                  }}
                >
                  + New Mock
                </Button>
              </div>
            ) : null}
          </TabsContent>
          <TabsContent value="selected" className="m-0 max-h-64 overflow-y-auto p-2">
            {selectedCount === 0 ? (
              <p className="text-muted-foreground px-1 py-2 text-sm">
                Pick accessories from Browse, then set quantities here.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {value
                  .filter((row) => row.catalogItemKey.trim())
                  .map((row) => {
                    const label = optionLabel(row.catalogItemKey, allOptions);
                    const catalogKind = parseCatalogItemKey(
                      row.catalogItemKey
                    )?.kind;
                    const editLabel =
                      catalogKind === "temp"
                        ? "Edit Mock"
                        : catalogKind === "item"
                          ? "Edit Item"
                          : "Edit";
                    return (
                      <li
                        key={row.clientKey}
                        className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {label}
                        </span>
                        <Input
                          className="h-7 w-14 shrink-0 px-1 text-center text-xs tabular-nums"
                          inputMode="decimal"
                          aria-label={`Quantity for ${label}`}
                          disabled={disabled}
                          value={row.qty}
                          onChange={(event) =>
                            onValueChange(
                              updateQuotationServiceItemQty(
                                value,
                                row.clientKey,
                                sanitizeQuotationLineQtyInput(
                                  event.target.value
                                )
                              )
                            )
                          }
                        />
                        {onEditCatalogKey && !disabled && catalogKind ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={cn(
                              QUOTATION_LINE_ITEM_ROW_LAYOUT.editSlot,
                              "h-7 justify-center px-2 text-xs whitespace-nowrap"
                            )}
                            onClick={() => {
                              setOpen(false);
                              onEditCatalogKey(row.catalogItemKey);
                            }}
                          >
                            {editLabel}
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon-xs"
                          variant="ghost"
                          className="shrink-0"
                          disabled={disabled}
                          aria-label={`Remove ${label}`}
                          onClick={() =>
                            onValueChange(
                              removeQuotationServiceItem(value, row.clientKey)
                            )
                          }
                        >
                          <X className="size-3.5" aria-hidden />
                        </Button>
                      </li>
                    );
                  })}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}