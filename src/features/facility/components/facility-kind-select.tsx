"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FacilityKind } from "@/features/facility/model/facility.types";
import { formatFacilityKind } from "@/features/facility/model/format-facility-kind";

export function FacilityKindSelect({
  id,
  value,
  onValueChange,
  disabled,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: FacilityKind | string;
  onValueChange: (value: FacilityKind) => void;
  disabled?: boolean;
  "aria-invalid"?: boolean;
}) {
  return (
    <Select
      value={value || null}
      onValueChange={(next) => {
        if (next === "store" || next === "warehouse") onValueChange(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={ariaInvalid}
        aria-label="Kind"
      >
        <SelectValue placeholder="Select kind">
          {value ? formatFacilityKind(value) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" side="bottom" sideOffset={4}>
        <SelectGroup>
          <SelectItem value="store">Store</SelectItem>
          <SelectItem value="warehouse">Warehouse</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}