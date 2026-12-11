"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LeadMockListViewFilter } from "@/lib/masters/lead-mock-list-url";
import {
  LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS,
  LIST_TOOLBAR_STATUS_FILTER_TRIGGER_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const FILTER_LABEL: Record<LeadMockListViewFilter, string> = {
  all: "All",
  active: "Active",
  converted: "Converted",
};

export function ListActiveConvertedStatusFilter({
  value,
  onValueChange,
  "aria-label": ariaLabel = "Filter by status",
  className,
}: {
  value: LeadMockListViewFilter;
  onValueChange: (value: LeadMockListViewFilter) => void;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <div className={cn(LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS, className)}>
      <Select
        value={value}
        onValueChange={(next) => {
          if (next === "all" || next === "active" || next === "converted") {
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
          <SelectItem value="converted">Converted</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}