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
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { dropdownGroupSectionStyles } from "@/lib/ui/dropdown-group-section";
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
  disabled?: boolean;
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
  disabled = false,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (disabled) {
      setOpen(false);
    }
  }, [disabled]);

  const allOptions = React.useMemo(() => {
    if (groups) {
      return groups.flatMap((g) => g.options);
    }
    return options;
  }, [groups, options]);

  const hasOptions = allOptions.length > 0;
  const selectedLabel = allOptions.find((opt) => opt.value === value)?.label;

  return (
    <Popover
      open={disabled ? false : open}
      onOpenChange={(next) => {
        if (!disabled) setOpen(next);
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-invalid={ariaInvalid}
            aria-expanded={open}
            aria-label={selectedLabel ?? placeholder}
            disabled={disabled}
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
        className="border-border/60 surface-portal w-max max-w-(--available-width) min-w-(--anchor-width) overflow-hidden rounded-lg p-0 shadow-xl"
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
                          {group.options.map((option) => (
                            <CommandItem
                              key={option.value}
                              value={`${group.label} ${option.label}`}
                              selected={value === option.value}
                              onSelect={() => {
                                if (allowDeselect && value === option.value) {
                                  onValueChange("");
                                } else {
                                  onValueChange(option.value);
                                }
                                setOpen(false);
                              }}
                            >
                              {option.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      );
                    })
                ) : (
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={`${option.value} ${option.label}`}
                        selected={value === option.value}
                        onSelect={() => {
                          if (allowDeselect && value === option.value) {
                            onValueChange("");
                          } else {
                            onValueChange(option.value);
                          }
                          setOpen(false);
                        }}
                      >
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
                      selectionIndicator={false}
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
                      value={
                        typeof footerAction.label === "string"
                          ? footerAction.label
                          : "__footer_action__"
                      }
                      selectionIndicator={false}
                      onSelect={() => {
                        setOpen(false);
                        footerAction.onSelect();
                      }}
                      className="text-primary font-medium [&>span]:overflow-visible [&>span]:text-clip [&>span]:whitespace-normal"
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
