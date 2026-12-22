import * as React from "react";

import { cn } from "@/lib/utils";

export function SalesOrderUnissuedCartShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "border-border/60 bg-background/35 w-full min-w-0 space-y-4 rounded-lg border p-6 backdrop-blur-md",
        className
      )}
    >
      <h3 className="text-foreground text-sm font-semibold">
        Unissued and Unbilled
      </h3>
      {children}
    </section>
  );
}
