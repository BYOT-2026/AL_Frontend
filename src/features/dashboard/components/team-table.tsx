import type { ReactNode } from "react";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type TeamTableProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function TeamTable({ label, children, className }: TeamTableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "focus-visible:ring-ring overflow-auto rounded-xl focus-visible:ring-2 focus-visible:ring-inset [&>div]:overflow-visible",
        className
      )}
    >
      <Table
        aria-label={label}
        className="bg-foreground/5 [&_thead]:bg-foreground/5"
      >
        {children}
      </Table>
    </div>
  );
}
