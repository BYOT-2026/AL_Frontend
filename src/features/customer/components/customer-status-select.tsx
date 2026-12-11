"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCustomerStatus } from "@/features/customer/model/format-customer-status";
import type { MasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

export function CustomerStatusSelect({
  id,
  value,
  onValueChange,
  disabled,
  className,
}: {
  id?: string;
  value: MasterActiveDisabledStatus | string;
  onValueChange: (value: MasterActiveDisabledStatus) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Select
      value={value || null}
      onValueChange={(next) => {
        if (next === "active" || next === "disabled") onValueChange(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        size="sm"
        className={cn("w-fit min-w-[5.5rem]", className)}
        aria-label="Status"
      >
        <SelectValue placeholder="Select status">
          {value ? formatCustomerStatus(value) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" side="bottom" sideOffset={4}>
        <SelectGroup>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="disabled">Disabled</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}