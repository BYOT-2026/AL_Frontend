"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * Canonical DatePicker extracted from V8 sales-record DateCellPicker.
 * Preserves trigger density, calendar composition, and medium date display.
 *
 * Accessibility: Base UI Popover exposes role="dialog". A visually hidden
 * PopoverTitle supplies the dialog accessible name via aria-labelledby.
 * The trigger uses its visible date/placeholder text as the accessible name
 * (icon is aria-hidden) to avoid label-content-name mismatch.
 */
export function DatePicker({
  date,
  onChange,
  disabled,
  className,
  placeholder = "Pick a date",
  id,
  "aria-label": ariaLabel,
  calendarLabel = "Choose date",
}: {
  date?: Date;
  onChange?: (next: Date | undefined) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
  /** Accessible name for the calendar popover dialog. */
  calendarLabel?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const display = date
    ? date.toLocaleDateString(undefined, { dateStyle: "medium" })
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={cn(
              "border-border/60 bg-background/40 h-8 w-full justify-start gap-1.5 px-2.5 text-left text-base font-normal md:text-sm",
              className
            )}
          />
        }
      >
        <CalendarIcon
          className="text-muted-foreground size-4 shrink-0"
          aria-hidden="true"
        />
        <span className="truncate">{display}</span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <PopoverTitle className="sr-only">{calendarLabel}</PopoverTitle>
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          onSelect={(d) => {
            onChange?.(d);
            if (d) setOpen(false);
          }}
          disabled={disabled}
        />
      </PopoverContent>
    </Popover>
  );
}
