"use client";

import { Progress } from "@/components/ui/progress";
import {
  evaluatePasswordStrength,
  type PasswordStrengthResult,
} from "@/features/profile/lib/password-strength";
import { cn } from "@/lib/utils";

export type PasswordStrengthMeterProps = {
  password: string;
  className?: string;
};

const INDICATOR_CLASS: Record<PasswordStrengthResult["score"], string> = {
  0: "[&_[data-slot=progress-indicator]]:bg-muted-foreground/40",
  1: "[&_[data-slot=progress-indicator]]:bg-[var(--status-danger-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-danger-fg-dark)]",
  2: "[&_[data-slot=progress-indicator]]:bg-[var(--status-warning-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-warning-fg-dark)]",
  3: "[&_[data-slot=progress-indicator]]:bg-[var(--status-info-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-info-fg-dark)]",
  4: "[&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg-dark)]",
};

/** Weak → Strong progress for a candidate password. */
export function PasswordStrengthMeter({
  password,
  className,
}: PasswordStrengthMeterProps) {
  const strength = evaluatePasswordStrength(password);
  const label = strength.label ?? "Weak";

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs font-medium">
          Password strength
        </span>
        <span className="text-muted-foreground text-xs tabular-nums">
          {password ? label : "—"}
        </span>
      </div>
      <Progress
        value={strength.percent}
        className={cn("gap-0", INDICATOR_CLASS[strength.score])}
        aria-label="Password strength"
        getAriaValueText={() => (password ? label : "Empty")}
      />
    </div>
  );
}
