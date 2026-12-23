"use client";

import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  buildFacilityBreakdown,
  type FacilityBreakdownDirectory,
} from "@/lib/inventory/facility-breakdown";
import { ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { STATUS_TONE, type StatusTone } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function FacilityQuantityPopover({
  label,
  value,
  facilities,
  tone,
  directory,
}: {
  label: string;
  value: string;
  facilities: readonly {
    facility_id: string;
    facility_name: string;
    qty: string;
  }[];
  tone: StatusTone;
  directory?: FacilityBreakdownDirectory;
}) {
  const rows = buildFacilityBreakdown(
    directory?.locations ?? [],
    facilities.map((facility) => ({
      id: facility.facility_id,
      name: facility.facility_name,
      quantity: facility.qty,
    }))
  );
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${label}: ${value}. View facility breakdown`}
        className={cn(
          "focus-visible:ring-ring inline-flex min-h-6 items-center gap-1 text-xs whitespace-nowrap tabular-nums focus-visible:ring-2",
          STATUS_TONE[tone]
        )}
      >
        {formatInventoryQtyForDisplay(value)}
        <ChevronDown className="size-3" />
      </PopoverTrigger>
      <PopoverContent className="w-56">
        <h4 className="text-xs font-semibold">{label} by facility</h4>
        {rows.length === 0 && directory?.status !== "loading" && (
          <p className="text-muted-foreground text-xs">
            No facility quantities.
          </p>
        )}
        {rows.map((facility) => (
          <div key={facility.id} className="flex justify-between gap-3 text-xs">
            <span className="truncate whitespace-nowrap" title={facility.name}>
              {facility.name}
            </span>
            <span className="font-medium tabular-nums">
              {facility.quantity !== null
                ? formatInventoryQtyForDisplay(facility.quantity)
                : ""}
            </span>
          </div>
        ))}
        {rows.length > 0 && (
          <div className="flex justify-between gap-3 border-t pt-1.5 text-xs font-semibold">
            <span>Total {label}</span>
            <span className="tabular-nums">
              {formatInventoryQtyForDisplay(value)}
            </span>
          </div>
        )}
        {directory?.status === "loading" && (
          <p className="text-muted-foreground text-xs">Loading facilities…</p>
        )}
        {directory?.status === "unavailable" && (
          <p className="text-muted-foreground text-xs">
            Full facility list unavailable.
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
