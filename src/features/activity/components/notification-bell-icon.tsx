import { Bell } from "lucide-react";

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
        pending && "bell-ring text-primary dark:text-status-info",
        className
      )}
    />
  );
}