"use client";

import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type MobileNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

/** Bottom tab bar for installed PWA / phone — icons + short labels, safe-area inset. */
export function MobileDashboardNav({
  items = [],
  activeId,
  onSelect,
  /** Extra controls in the horizontal scroll row (e.g. Configuration). */
  scrollTrailing,
  /** Fixed cluster after the separator (search, notifications, profile). */
  trailing,
  className,
}: {
  items?: MobileNavItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  scrollTrailing?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}) {
  return (
    <nav
      aria-label="Main navigation"
      className={cn(
        "border-border/70 bg-background/90 fixed inset-x-0 bottom-0 z-30 flex items-stretch gap-1 border-t backdrop-blur-md",
        "pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1",
        "pl-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))]",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex min-w-min items-stretch gap-0.5 px-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="flex shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onSelect?.(item.id)}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-muted-foreground flex h-auto min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium leading-tight",
                    "hover:bg-muted/60 hover:text-foreground",
                    isActive &&
                      "bg-muted/80 text-foreground font-semibold"
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  <span className="max-w-[5rem] truncate text-center">
                    {item.label}
                  </span>
                </Button>
              </li>
            );
          })}
          {scrollTrailing}
        </ul>
      </div>
      {trailing ? (
        <>
          <div
            className="bg-border/80 my-1.5 w-px shrink-0 self-stretch"
            aria-hidden
          />
          <div className="flex shrink-0 items-center gap-0.5 pl-0.5 pr-1">
            {trailing}
          </div>
        </>
      ) : null}
    </nav>
  );
}

/** Icon-only controls in the fixed bottom cluster (matches min touch target). */
export const MOBILE_BOTTOM_NAV_ICON_BUTTON_CLASS =
  "text-muted-foreground hover:bg-muted/60 hover:text-foreground size-10 shrink-0";

export const MOBILE_BOTTOM_NAV_SCROLL_PADDING_CLASS =
  "max-md:pb-[calc(4.25rem+env(safe-area-inset-bottom))]";