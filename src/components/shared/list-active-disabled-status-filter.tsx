"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS,
  LIST_TOOLBAR_STATUS_FILTER_TRIGGER_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type ActiveDisabledListStatusFilter = "all" | "active" | "disabled";

const FILTER_LABEL: Record<ActiveDisabledListStatusFilter, string> = {
  all: "All",
  active: "Active",
  disabled: "Disabled",
};

export function ListActiveDisabledStatusFilter({
  value,
  onValueChange,
  "aria-label": ariaLabel = "Filter by status",
  className,
}: {
  value: ActiveDisabledListStatusFilter;
  onValueChange: (value: ActiveDisabledListStatusFilter) => void;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <div className={cn(LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS, className)}>
      <Select
        value={value}
        onValueChange={(next) => {
          if (next === "all" || next === "active" || next === "disabled") {
            onValueChange(next);
          }
        }}
      >
        <SelectTrigger
          size="sm"
          className={LIST_TOOLBAR_STATUS_FILTER_TRIGGER_CLASS}
          aria-label={ariaLabel}
        >
          <SelectValue>{FILTER_LABEL[value]}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="disabled">Disabled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}