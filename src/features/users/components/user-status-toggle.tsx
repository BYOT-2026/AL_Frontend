"use client";

import { Switch } from "@/components/ui/switch";
import { formatUserStatus } from "@/features/users/model/format-user-status";
import { cn } from "@/lib/utils";

/** Active ↔ disabled via registry Switch (on = active). */
export function UserStatusToggle({
  id,
  value,
  onValueChange,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: "active" | "disabled" | string;
  onValueChange: (value: "active" | "disabled") => void;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
}) {
  const active = value !== "disabled";
  const status: "active" | "disabled" = active ? "active" : "disabled";

  return (
    <div
      className={cn(
        "border-input bg-background flex h-8 w-full items-center justify-between gap-3 rounded-lg border px-3",
        className
      )}
    >
      <span className="text-sm font-medium">{formatUserStatus(status)}</span>
      <Switch
        id={id}
        checked={active}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        aria-label={active ? "Set status to disabled" : "Set status to active"}
        onCheckedChange={(checked) =>
          onValueChange(checked ? "active" : "disabled")
        }
      />
    </div>
  );
}