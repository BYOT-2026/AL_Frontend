"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EnquiriesListStatusFilter } from "@/features/enquiry/model/enquiries-list-url";
import {
  LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS,
  LIST_TOOLBAR_STATUS_FILTER_TRIGGER_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const FILTER_LABEL: Record<EnquiriesListStatusFilter, string> = {
  all: "All statuses",
  draft: "Draft",
  submitted: "Submitted",
  cancelled: "Cancelled",
};

export function EnquiryListStatusFilter({
  value,
  onValueChange,
  "aria-label": ariaLabel = "Filter enquiries by status",
  className,
}: {
  value: EnquiriesListStatusFilter;
  onValueChange: (value: EnquiriesListStatusFilter) => void;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <div className={cn(LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS, className)}>
      <Select
        value={value}
        onValueChange={(next) => {
          if (
            next === "all" ||
            next === "draft" ||
            next === "submitted" ||
            next === "cancelled"
          ) {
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
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="submitted">Submitted</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}