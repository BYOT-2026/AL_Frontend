"use client";

import * as React from "react";

import { CanSee } from "@/components/shared/can-see";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { PermissionKey } from "@/lib/permissions";

export type MobileNavMenuSheetItem = {
  id: string;
  label: string;
  onSelect: () => void;
  permission?: PermissionKey;
  destructive?: boolean;
  endAdornment?: React.ReactNode;
};

export type MobileNavMenuSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  trigger: React.ReactElement;
  items: MobileNavMenuSheetItem[];
};

/** Bottom sheet for module / configuration links on mobile (opaque, no overlap with page). */
export function MobileNavMenuSheet({
  open,
  onOpenChange,
  title,
  trigger,
  items,
}: MobileNavMenuSheetProps) {
  const handleSelect = (item: MobileNavMenuSheetItem) => {
    item.onSelect();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger render={trigger} />
      <SheetContent
        side="bottom"
        className="max-h-[min(70vh,24rem)] gap-0 overflow-hidden p-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <SheetHeader className="border-border border-b px-4 py-3">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <ul className="flex flex-col gap-0.5 overflow-y-auto p-2">
          {items.map((item) => {
            const row = (
              <li key={item.id}>
                <Button
                  type="button"
                  variant="ghost"
                  className={
                    item.destructive
                      ? "text-destructive hover:text-destructive h-11 w-full justify-start px-3 text-sm font-normal"
                      : "h-11 w-full justify-start px-3 text-sm font-normal"
                  }
                  onClick={() => handleSelect(item)}
                >
                  {item.label}
                  {item.endAdornment}
                </Button>
              </li>
            );

            if (!item.permission) {
              return row;
            }

            return (
              <CanSee key={item.id} permission={item.permission}>
                {row}
              </CanSee>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
