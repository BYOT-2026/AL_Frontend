"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";
import { dropdownGroupSectionStyles } from "@/lib/ui/dropdown-group-section";

export type ItemComboboxOption = {
  id: string;
  itemName: string;
  itemCode?: string;
  brand?: string;
  itemGroup?: string;
  uom?: string;
  maintainStock?: boolean;
};

export type ItemComboboxGroup = {
  label: string;
  items: ItemComboboxOption[];
};

export function formatItemComboboxDetailLine(
  item: Pick<
    ItemComboboxOption,
    "itemCode" | "brand" | "itemGroup" | "uom" | "maintainStock"
  >
): string {
  return [
    item.itemCode,
    item.brand,
    item.itemGroup,
    item.maintainStock === false ? "Service" : item.uom,
  ]
    .filter(Boolean)
    .join(" • ");
}

export function findItemComboboxOption(
  groups: readonly ItemComboboxGroup[],
  itemId: string
): ItemComboboxOption | undefined {
  for (const group of groups) {
    const match = group.items.find((item) => item.id === itemId);
    if (match) return match;
  }
  return undefined;
}

export function itemComboboxOptionSearchValue(
  item: ItemComboboxOption
): string {
  return [
    item.itemName,
    item.itemCode,
    item.brand,
    item.itemGroup,
    item.maintainStock === false ? "Service" : item.uom,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Presentation ItemCombobox — V8 visual/interaction pattern without CRM store,
 * router, or API coupling. Consumers pass grouped options via props.
 */
export function ItemCombobox({
  value,
  onValueChange,
  groups,
  className,
  placeholder = "Search items...",
  onCreateOptional,
  createLabel = "Create item",
  disabled = false,
  /** When `value` is set but not in `groups`, show this label (e.g. API `item_name`). */
  resolvedLabel,
  "aria-invalid": ariaInvalid,
}: {
  value: string;
  onValueChange: (value: string) => void;
  groups: ItemComboboxGroup[];
  className?: string;
  placeholder?: string;
  onCreateOptional?: () => void;
  createLabel?: string;
  disabled?: boolean;
  resolvedLabel?: string;
  "aria-invalid"?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const flat = React.useMemo(
    () => groups.flatMap((group) => group.items),
    [groups]
  );

  const filteredGroups = React.useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return groups.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const label = [
          item.itemName,
          item.itemCode,
          item.brand,
          item.itemGroup,
          item.maintainStock === false ? "Service" : item.uom,
        ]
          .join(" ")
          .toLowerCase();
        return tokens.every((token) => label.includes(token));
      }),
    }));
  }, [groups, query]);

  const selectedItem =
    flat.find(
      (item) => item.id.trim().toLowerCase() === value.trim().toLowerCase()
    ) ??
    (value.trim() && resolvedLabel?.trim()
      ? { id: value.trim(), itemName: resolvedLabel.trim() }
      : null);

  return (
    <Combobox
      items={groups}
      open={open}
      onOpenChange={(nextOpen) => {
        if (disabled) return;
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
      onInputValueChange={(input, { reason }) => {
        if (reason === "input-change" || reason === "input-clear")
          setQuery(input);
      }}
      filteredItems={filteredGroups}
      value={selectedItem}
      onValueChange={(item: ItemComboboxOption | null) =>
        onValueChange(item?.id ?? "")
      }
      itemToStringLabel={(item: ItemComboboxOption) => item.itemName}
    >
      <ComboboxInput
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        className={`border-border/60 !bg-background/35 ${className ?? ""}`}
      />
      <ComboboxContent className="surface-portal border-border/60 shadow-xl">
        <ComboboxList>
          {filteredGroups.map((group, groupIndex) => {
            const section = dropdownGroupSectionStyles(group.label, groupIndex);
            return (
            <ComboboxGroup key={group.label} items={group.items}>
              <ComboboxLabel className={section.labelClassName}>
                {group.label}
              </ComboboxLabel>
              <ComboboxCollection>
                {(item: ItemComboboxOption) => (
                  <ComboboxItem key={item.id} value={item}>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {item.itemName}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {formatItemComboboxDetailLine(item)}
                      </span>
                    </div>
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
            );
          })}
        </ComboboxList>
        {onCreateOptional ? (
          <div className="border-border/60 border-t p-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false);
                setQuery("");
                onCreateOptional();
              }}
              className="text-primary hover:text-primary h-8 w-full justify-start gap-1.5 px-2 text-sm font-medium"
            >
              {createLabel.startsWith("+") ? (
                createLabel
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {createLabel}
                </>
              )}
            </Button>
          </div>
        ) : null}
      </ComboboxContent>
    </Combobox>
  );
}