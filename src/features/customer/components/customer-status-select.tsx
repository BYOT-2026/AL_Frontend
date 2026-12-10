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

export function CustomerStatusSelect({
  id,
  value,
  onValueChange,
  disabled,
}: {
  id?: string;
  value: "active" | "inactive" | string;
  onValueChange: (value: "active" | "inactive") => void;
  disabled?: boolean;
}) {
  return (
    <Select
      value={value || null}
      onValueChange={(next) => {
        if (next === "active" || next === "inactive") onValueChange(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger id={id} className="w-full" aria-label="Status">
        <SelectValue placeholder="Select status">
          {value ? formatCustomerStatus(value) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" side="bottom" sideOffset={4}>
        <SelectGroup>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}