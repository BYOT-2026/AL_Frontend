"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatUserStatus } from "@/features/users/model/format-user-status";

/** Account status — Primitives/Select (Storybook) with check indicator on the right. */
export function UserStatusSelect({
  id,
  value,
  onValueChange,
  disabled,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: "active" | "disabled" | string;
  onValueChange: (value: "active" | "disabled") => void;
  disabled?: boolean;
  "aria-invalid"?: boolean;
}) {
  return (
    <Select
      value={value || null}
      onValueChange={(next) => {
        if (next === "active" || next === "disabled") {
          onValueChange(next);
        }
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={ariaInvalid}
        aria-label="Status"
      >
        <SelectValue placeholder="Select status">
          {value ? formatUserStatus(value) : null}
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