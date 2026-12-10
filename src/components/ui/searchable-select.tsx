"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface SearchableOption {
  value: string;
  label: string;
}

export interface SearchableGroup {
  label: string;
  options: SearchableOption[];
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  noOptionsText?: string;
  "aria-invalid"?: boolean;
  options?: SearchableOption[];
  groups?: SearchableGroup[];
  footerAction?: {
    label: React.ReactNode;
    onSelect: () => void;
  };
  /** Clicking the active option again clears the value (empty string). */
  allowDeselect?: boolean;
  className?: string;
}

export function SearchableSelect({
  id,
  value,
  onValueChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  noOptionsText = "No options available.",
  "aria-invalid": ariaInvalid,
  options = [],
  groups,
  footerAction,
  allowDeselect = false,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  const allOptions = React.useMemo(() => {
    if (groups) {
      return groups.flatMap((g) => g.options);
    }
    return options;
  }, [groups, options]);

  const hasOptions = allOptions.length > 0;
  const selectedLabel = allOptions.find((opt) => opt.value === value)?.label;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-invalid={ariaInvalid}
            aria-expanded={open}
            aria-label={selectedLabel ?? placeholder}
            className={cn(
              "border-border/60 !bg-background/35 h-8 w-full justify-between px-2.5 font-normal",
              !selectedLabel && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <span className="truncate" aria-hidden="true">
          {selectedLabel ?? placeholder}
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
          {placeholder || "Select option"}
        </PopoverTitle>
        {!hasOptions && !footerAction ? (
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
              {hasOptions &&
                (groups ? (
                  groups
                    .filter((group) => group.options.length > 0)
                    .map((group) => (
                      <CommandGroup key={group.label} heading={group.label}>
                        {group.options.map((option) => (
                          <CommandItem
                            key={option.value}
                            value={`${group.label} ${option.label}`}
                            onSelect={() => {
                              if (allowDeselect && value === option.value) {
                                onValueChange("");
                              } else {
                                onValueChange(option.value);
                              }
                              setOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-3.5 w-3.5",
                                value === option.value
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                              aria-hidden="true"
                            />
                            {option.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    ))
                ) : (
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.label}
                        onSelect={() => {
                          if (allowDeselect && value === option.value) {
                            onValueChange("");
                          } else {
                            onValueChange(option.value);
                          }
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-3.5 w-3.5",
                            value === option.value ? "opacity-100" : "opacity-0"
                          )}
                          aria-hidden="true"
                        />
                        {option.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))}
              {allowDeselect && value ? (
                <>
                  <CommandSeparator />
                  <CommandGroup>
                    <CommandItem
                      value="__clear_selection__"
                      onSelect={() => {
                        onValueChange("");
                        setOpen(false);
                      }}
                      className="text-muted-foreground"
                    >
                      Clear selection
                    </CommandItem>
                  </CommandGroup>
                </>
              ) : null}
              {footerAction && (
                <>
                  {hasOptions && <CommandSeparator />}
                  <CommandGroup>
                    <CommandItem
                      value="__footer_action__"
                      onSelect={() => {
                        setOpen(false);
                        footerAction.onSelect();
                      }}
                      className="text-primary font-medium"
                    >
                      {footerAction.label}
                    </CommandItem>
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}
