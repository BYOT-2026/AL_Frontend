"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function QuickLinkRow({ link }: { link: DocumentQuickLink }) {
  const rowClass = cn(
    "group flex w-full items-center justify-between gap-2 text-left text-xs font-medium tracking-wide uppercase",
    link.disabled
      ? "text-muted-foreground/60 pointer-events-none"
      : "text-foreground/90 hover:text-foreground"
  );
  const icon = (
    <ArrowUpRight
      className={cn(
        "size-3.5 shrink-0 opacity-60 transition-opacity",
        !link.disabled && "group-hover:opacity-100"
      )}
      aria-hidden
    />
  );

  if (link.href && !link.disabled) {
    return (
      <Link href={link.href} className={rowClass}>
        <span className="truncate">{link.label}</span>
        {icon}
      </Link>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={link.disabled}
      className={cn(rowClass, "h-auto px-0 py-0.5 font-medium")}
      onClick={() => link.onSelect?.()}
    >
      <span className="truncate">{link.label}</span>
      {icon}
    </Button>
  );
}

export function DocumentQuickLinksEdgePill({
  links = [],
}: {
  links?: DocumentQuickLink[];
}) {
  if (links.length === 0) return null;

  return (
    <div className="fixed top-20 right-0 z-20">
      <Popover>
        <PopoverTrigger
          openOnHover
          delay={150}
          closeDelay={200}
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-auto min-h-20 w-5 rounded-l-md rounded-r-none border-r-0 px-0 py-2 text-[8px] font-semibold tracking-[0.12em] uppercase [writing-mode:vertical-rl]"
            />
          }
        >
          Quick links
        </PopoverTrigger>
        <PopoverContent side="left" align="start" className="w-56">
          <PopoverTitle className="text-muted-foreground text-[10px] font-semibold tracking-[0.2em] uppercase">
            Quick links
          </PopoverTitle>
          <nav aria-label="Quick links" className="flex flex-col gap-2.5">
            {links.map((link) => (
              <QuickLinkRow key={link.id} link={link} />
            ))}
          </nav>
        </PopoverContent>
      </Popover>
    </div>
  );
}
