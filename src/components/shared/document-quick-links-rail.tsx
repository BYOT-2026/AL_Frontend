"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DocumentQuickLink = {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
};

export type DocumentQuickLinksRailProps = {
  links?: DocumentQuickLink[];
  className?: string;
};

function QuickLinkRow({
  link,
}: {
  link: DocumentQuickLink;
}) {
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
      <Link key={link.id} href={link.href} className={rowClass}>
        <span className="truncate">{link.label}</span>
        {icon}
      </Link>
    );
  }

  return (
    <Button
      key={link.id}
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

export function DocumentQuickLinksRail({
  links = [],
  className,
}: DocumentQuickLinksRailProps) {
  if (links.length === 0) {
    return null;
  }

  return (
    <aside
      aria-label="Quick links"
      className={cn(
        "flex w-36 shrink-0 flex-col items-center gap-3 self-stretch border-l border-white/35 px-4 py-0.5 xl:w-44 xl:px-6",
        className
      )}
    >
      <h2 className="text-muted-foreground w-full text-center text-[10px] font-semibold tracking-[0.2em] uppercase">
        Quick links
      </h2>
      {links.length > 0 ? (
        <nav className="flex w-full flex-col gap-2.5">
          {links.map((link) => (
            <QuickLinkRow key={link.id} link={link} />
          ))}
        </nav>
      ) : null}
    </aside>
  );
}