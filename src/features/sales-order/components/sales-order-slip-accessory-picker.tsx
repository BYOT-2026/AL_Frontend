"use client";

import * as React from "react";
import { ChevronsUpDown, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Item } from "@/features/item/model/item.types";

export function SalesOrderSlipAccessoryPicker({
  items,
  selectedIds,
  required,
  noAccessoriesUsed,
  onNoAccessoriesChange,
  onToggle,
}: {
  items: readonly Item[];
  selectedIds: readonly string[];
  required: boolean;
  noAccessoriesUsed: boolean;
  onNoAccessoriesChange: (checked: boolean) => void;
  onToggle: (id: string, checked: boolean) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const query = search.trim().toLowerCase();
  const visible = items.filter((item) =>
    `${item.skuName} ${item.skuCode ?? ""}`.toLowerCase().includes(query)
  );
  const label = noAccessoriesUsed
    ? "No accessories used"
    : selectedIds.length
      ? `Accessories (${selectedIds.length})`
      : required
        ? "Tag accessories (required)"
        : "Tag accessories (optional)";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-7 w-fit justify-between gap-2 px-2.5 text-xs font-normal"
          />
        }
      >
        <span
          className={
            selectedIds.length || noAccessoriesUsed
              ? "truncate"
              : "text-muted-foreground truncate"
          }
        >
          {label}
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 max-w-[calc(100vw-2rem)] gap-2">
        <div className="relative">
          <Search
            className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search accessories..."
            aria-label="Search accessories"
            className="h-8 pl-8 text-xs"
          />
        </div>
        <div
          className="max-h-64 space-y-1 overflow-y-auto"
          role="group"
          aria-label="Select accessories"
        >
          {required && (
            <label className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm">
              <Checkbox
                checked={noAccessoriesUsed}
                onCheckedChange={(checked) =>
                  onNoAccessoriesChange(checked === true)
                }
              />
              <span>No accessories used</span>
            </label>
          )}
          {visible.map((item) => (
            <label
              key={item.id}
              className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm"
            >
              <Checkbox
                checked={selectedIds.includes(item.id)}
                onCheckedChange={(checked) =>
                  onToggle(item.id, checked === true)
                }
              />
              <span>{item.skuName}</span>
            </label>
          ))}
          {visible.length === 0 && (
            <p className="text-muted-foreground px-2 py-3 text-center text-xs">
              No accessories found.
            </p>
          )}
        </div>
        <div className="border-border/60 flex items-center justify-between gap-2 border-t pt-2">
          <span className="text-muted-foreground text-xs">
            {noAccessoriesUsed
              ? "No accessories used"
              : `${selectedIds.length} selected`}
          </span>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
