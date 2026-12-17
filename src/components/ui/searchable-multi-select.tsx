"use client";

import * as React from "react";
import { ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SearchableOption } from "@/components/ui/searchable-select";
import { cn } from "@/lib/utils";

export type SearchableMultiSelectProps = {
  id?: string;
  value: string[];
  onValueChange: (value: string[]) => void;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  noOptionsText?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  className?: string;
};

export function SearchableMultiSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found.",
  noOptionsText = "No options available.",
  disabled = false,
  "aria-invalid": ariaInvalid,
  className,
}: SearchableMultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const selectedLabels = React.useMemo(() => {
    const labels = value
      .map((id) => options.find((opt) => opt.value === id)?.label)
      .filter((label): label is string => Boolean(label));
    return labels.join(", ");
  }, [options, value]);

  const toggleValue = React.useCallback(
    (next: string) => {
      if (value.includes(next)) {
        onValueChange(value.filter((row) => row !== next));
        return;
      }
      onValueChange([...value, next]);
    },
    [onValueChange, value]
  );

  const hasOptions = options.length > 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-invalid={ariaInvalid}
            aria-expanded={open}
            aria-label={selectedLabels || placeholder}
            disabled={disabled}
            className={cn(
              "border-border/60 !bg-background/35 h-8 w-full justify-between px-2.5 font-normal",
              !selectedLabels && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <span className="truncate" aria-hidden="true">
          {selectedLabels || placeholder}
        </span>
        <ChevronsUpDown
          className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50"
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="border-border/60 surface-portal w-[var(--anchor-width)] overflow-hidden rounded-lg p-0 shadow-xl"
      >
        <PopoverTitle className="sr-only">
          {placeholder || "Select options"}
        </PopoverTitle>
        {!hasOptions ? (
          <p
            role="status"
            className="text-muted-foreground px-3 py-2.5 text-sm"
          >
            {noOptionsText}
          </p>
        ) : (
          <Command className="bg-transparent">
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={`${option.value} ${option.label}`}
                    selected={value.includes(option.value)}
                    onSelect={() => toggleValue(option.value)}
                  >
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}