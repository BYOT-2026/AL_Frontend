"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Frosted list search field.
 * Frost lives on the wrapper (inputs often ignore backdrop-filter).
 */
export function ListSearchInput({
  className,
  inputClassName,
  ...props
}: React.ComponentProps<"input"> & {
  inputClassName?: string;
}) {
  return (
    <div className={cn("surface-search relative w-full max-w-xs", className)}>
      <Search
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
        aria-hidden="true"
      />
      <Input
        type="text"
        role="searchbox"
        enterKeyHint="search"
        autoComplete="off"
        {...props}
        className={cn(
          "border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
          "pl-9",
          inputClassName
        )}
      />
    </div>
  );
}
