"use client";

import { Switch } from "@/components/ui/switch";
import { formatCustomerStatus } from "@/features/customer/model/format-customer-status";
import type { MasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

/** Active ↔ disabled via Switch (on = active). */
export function CustomerStatusToggle({
  id,
  value,
  onValueChange,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: MasterActiveDisabledStatus | string;
  onValueChange: (value: MasterActiveDisabledStatus) => void;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
}) {
  const active = value !== "disabled";
  const status: MasterActiveDisabledStatus = active ? "active" : "disabled";

  return (
    <div
      className={cn(
        "border-input bg-background flex h-8 w-full items-center justify-between gap-3 rounded-lg border px-3",
        className
      )}
    >
      <span className="text-sm font-medium">{formatCustomerStatus(status)}</span>
      <Switch
        id={id}
        checked={active}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        aria-label={active ? "Set status to disabled" : "Set status to active"}
        className="shrink-0"
        onCheckedChange={(checked) =>
          onValueChange(checked ? "active" : "disabled")
        }
      />
    </div>
  );
}