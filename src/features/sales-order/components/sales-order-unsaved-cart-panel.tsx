"use client";

import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { Item } from "@/features/item/model/item.types";
import { SalesCartSummaryView } from "@/features/sales-order/components/sales-cart-summary";
import type { SalesOrderCartDraftRow } from "@/features/sales-order/components/sales-order-cart-draft-editor";
import { SalesOrderLinesTable } from "@/features/sales-order/components/sales-order-lines-table";
import { salesCartSummaryFromDraftRows } from "@/features/sales-order/model/sales-cart-summary-preview";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { SLIP_CREATE_BUTTON_CLASS } from "@/lib/status-styles";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

export function SalesOrderUnsavedCartPanel({
  rows,
  itemGroups,
  itemsById,
  inventoryByItemId,
  facilityDirectory,
  inventoryError,
  onRetryInventory,
  onRowsChange,
}: {
  rows: SalesOrderCartDraftRow[];
  itemGroups: ItemComboboxGroup[];
  itemsById: ReadonlyMap<string, Item>;
  inventoryByItemId?: ReadonlyMap<string, InventoryItem>;
  facilityDirectory?: FacilityBreakdownDirectory;
  inventoryError?: unknown;
  onRetryInventory?: () => void;
  onRowsChange: (rows: SalesOrderCartDraftRow[]) => void;
}) {
  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-8">
      <div className="min-w-0 lg:col-span-2">
        <SalesCartSummaryView summary={salesCartSummaryFromDraftRows(rows)} />
      </div>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-6 backdrop-blur-md lg:col-start-1 lg:row-start-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Unissued and Unbilled</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.regular}`}
              disabled
            >
              <FileText />
              Create Regular Slip
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.dc}`}
              disabled
            >
              <FileText />
              Create DC Slip
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.sample}`}
              disabled
            >
              <FileText />
              Create Sample Slip
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          Confirm the Sales Order before creating slips.
        </p>
        {inventoryError ? (
          <p role="alert" className="text-destructive text-sm">
            {userFacingApiMessage(inventoryError)}{" "}
            {onRetryInventory ? (
              <Button variant="outline" size="sm" onClick={onRetryInventory}>
                Retry accessory stock
              </Button>
            ) : null}
          </p>
        ) : null}
        <div className="space-y-3">
          <SalesOrderLinesTable
            lines={[]}
            readOnly={false}
            facilityDirectory={facilityDirectory}
            selection={{
              enabled: false,
              selectableIds: [],
              selectedIds: [],
              onChange: () => undefined,
            }}
            newRows={{
              rows,
              itemGroups,
              itemsById,
              inventoryByItemId,
              onRowsChange,
            }}
          />
        </div>
        <p className="text-muted-foreground text-xs">
          Click available or net issued quantities for a detailed breakdown.
        </p>
      </section>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-3 backdrop-blur-md lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Issued and Unbilled</h3>
          <Button variant="outline" size="sm" className="h-7 text-xs" disabled>
            Review Billing
          </Button>
        </div>
        <div className="border-border/60 flex items-center gap-2 border-t pt-3">
          <h4 className="text-xs font-semibold">Slips</h4>
          <Checkbox aria-label="Select all unbilled slips" disabled />
        </div>
        <p className="text-muted-foreground text-sm">
          No unbilled slips on this page.
        </p>
      </section>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-6 backdrop-blur-md lg:col-start-1 lg:row-start-3">
        <h3 className="text-sm font-semibold">Issued and Billed</h3>
        <p className="text-muted-foreground text-sm">
          No billed slips on this page.
        </p>
      </section>
    </div>
  );
}
