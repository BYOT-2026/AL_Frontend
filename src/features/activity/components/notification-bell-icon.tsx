import { Bell } from "lucide-react";

import { STATUS_INFO_ACCENT_TEXT_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function NotificationBellIcon({
  pending = false,
  className,
}: {
  /** Pending follow-ups: blue bell stroke + ring motion (respects reduced motion). */
  pending?: boolean;
  className?: string;
}) {
  return (
    <Bell
      aria-hidden
      className={cn(
        pending && cn("bell-ring", STATUS_INFO_ACCENT_TEXT_CLASS),
        className
      )}
    />
  );
}