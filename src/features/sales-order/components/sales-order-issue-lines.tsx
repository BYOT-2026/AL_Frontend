"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  IssueStock,
  SalesCartLine,
} from "@/features/sales-order/model/sales-cart";
import type { Item } from "@/features/item/model/item.types";
import { SalesOrderSlipAccessoryPicker } from "@/features/sales-order/components/sales-order-slip-accessory-picker";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  allocationTotal,
  expressBalanceAllocations,
  issuedServiceAccessorySummary,
  slipFacilityAvailableQty,
  slipFacilityQtyError,
  slipLinePendingQty,
  slipPendingQtyError,
  type IssuedServiceSource,
  type SlipFacilityColumn,
} from "@/features/sales-order/model/sales-slip-create";
import {
  salesOrderLineIsService,
  type SalesOrderLine,
} from "@/features/sales-order/model/sales-order.types";
import type {
  IssueDraft,
  IssueLineDraft,
} from "@/features/sales-order/model/sales-issue-draft";
import { sanitizePositiveInventoryQtyInput } from "@/lib/inventory/inventory-qty-math";
import { cn } from "@/lib/utils";

const emptyLine: IssueLineDraft = {
  allocations: {},
  noAccessories: false,
  accessories: {},
};

function QtyCell({
  value,
  available,
  error,
  label,
  accent,
  onChange,
}: {
  value: string;
  available: string;
  error: string | null;
  label: string;
  accent: "dc" | "regular";
  onChange: (qty: string) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Input
        type="text"
        inputMode="decimal"
        aria-label={label}
        value={value}
        onChange={(event) =>
          onChange(sanitizePositiveInventoryQtyInput(event.target.value))
        }
        className={cn(
          "h-7 w-20 text-right text-xs tabular-nums",
          error
            ? "border-destructive focus-visible:ring-destructive"
            : accent === "regular"
              ? "border-indigo-500/40 bg-indigo-500/5"
              : "border-blue-500/40 bg-blue-500/5"
        )}
      />
      <span className="text-muted-foreground text-[10px] tabular-nums">
        Avail: {formatInventoryQtyForDisplay(available)}
      </span>
      {error && <span className="text-destructive text-[10px]">{error}</span>}
    </div>
  );
}

export function SalesOrderIssueLines({
  lines,
  cartLines,
  inventory,
  items,
  columns,
  draft,
  accent,
  accessoriesRequired,
  express = false,
  issuedServiceSources,
  onChange,
}: {
  lines: readonly SalesOrderLine[];
  cartLines?: readonly SalesCartLine[];
  inventory: readonly IssueStock[];
  items: readonly Item[];
  columns: readonly SlipFacilityColumn[];
  draft: IssueDraft;
  accent: "dc" | "regular";
  accessoriesRequired: boolean;
  express?: boolean;
  issuedServiceSources?: ReadonlyMap<string, IssuedServiceSource>;
  onChange: (draft: IssueDraft) => void;
}) {
  const cartById = new Map((cartLines ?? []).map((line) => [line.id, line]));
  const accessories = items.filter(
    (item) =>
      item.itemType === "accessory" &&
      item.isStockItem === true &&
      item.status !== "disabled"
  );
  const update = (lineId: string, patch: Partial<IssueLineDraft>) =>
    onChange({
      ...draft,
      [lineId]: { ...(draft[lineId] ?? emptyLine), ...patch },
    });
  const remove = (lineId: string) => {
    const next = { ...draft };
    delete next[lineId];
    onChange(next);
  };
  const visible = lines.filter((line) => draft[line.id]);
  const goods = visible.filter((line) => !salesOrderLineIsService(line));
  const services = visible.filter((line) => salesOrderLineIsService(line));

  if (!visible.length) {
    return (
      <p className="text-muted-foreground text-sm">
        {express
          ? "No new stock deductions are needed for this billing."
          : "No order lines are available."}
      </p>
    );
  }

  return (
    <div className="border-border/60 overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="border-border/60 hover:bg-transparent">
            <TableHead className="w-10 text-center" />
            <TableHead className="w-56 max-w-[240px]">Item Name</TableHead>
            <TableHead className="w-28 text-center">To Issue</TableHead>
            {columns.map((column) => (
              <TableHead key={column.facilityId} className="w-32 text-center">
                {column.facilityName}
              </TableHead>
            ))}
            <TableHead className="w-12 text-center" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {goods.map((line, index) => {
            const entry = draft[line.id] ?? emptyLine;
            const cartLine = cartById.get(line.id);
            const pending = slipLinePendingQty(line, cartLine);
            const total = allocationTotal(entry.allocations);
            const pendingError = slipPendingQtyError(total, pending);
            const itemName = line.itemName ?? line.skuCode ?? line.itemId;
            return (
              <TableRow
                key={line.id}
                className="border-border/60 hover:bg-foreground/[0.02]"
              >
                <TableCell className="text-muted-foreground text-center text-xs tabular-nums">
                  {index + 1}
                </TableCell>
                <TableCell className="text-xs font-medium">
                  {itemName}{" "}
                  <span className="text-muted-foreground font-normal">
                    · {line.uom}
                  </span>
                </TableCell>
                <TableCell className="text-center text-xs font-medium tabular-nums">
                  {formatInventoryQtyForDisplay(express ? pending : total)}
                  {!express && (
                    <p className="text-muted-foreground text-[10px]">
                      Pending: {formatInventoryQtyForDisplay(pending)}
                    </p>
                  )}
                  {pendingError && (
                    <p className="text-destructive text-[10px] font-normal">
                      {pendingError}
                    </p>
                  )}
                </TableCell>
                {columns.map((column) => {
                  const available = slipFacilityAvailableQty(
                    line.itemId,
                    column.facilityId,
                    cartLine,
                    inventory
                  );
                  const qty = entry.allocations[column.facilityId] ?? "";
                  return (
                    <TableCell
                      key={column.facilityId}
                      className="text-center text-xs tabular-nums"
                    >
                      <QtyCell
                        value={qty}
                        available={available}
                        error={slipFacilityQtyError(qty, available)}
                        label={`${column.facilityName} quantity for ${itemName}`}
                        accent={accent}
                        onChange={(next) =>
                          update(line.id, {
                            allocations: express
                              ? expressBalanceAllocations(
                                  entry.allocations,
                                  column.facilityId,
                                  next,
                                  pending,
                                  columns.map((item) => item.facilityId)
                                )
                              : {
                                  ...entry.allocations,
                                  [column.facilityId]: next,
                                },
                          })
                        }
                      />
                    </TableCell>
                  );
                })}
                <TableCell className="text-center">
                  {!express && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${itemName} from transaction`}
                      onClick={() => remove(line.id)}
                      className="text-muted-foreground hover:text-destructive h-7 w-7"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
          {services.map((line) => {
            const entry = draft[line.id] ?? emptyLine;
            const itemName = line.itemName ?? line.skuCode ?? line.itemId;
            const selectedIds = Object.keys(entry.accessories);
            const issuedSource = issuedServiceSources?.get(line.id);
            const lineAccessoriesRequired =
              accessoriesRequired && issuedSource === undefined;
            const missingChoice =
              lineAccessoriesRequired &&
              !entry.noAccessories &&
              selectedIds.length === 0;
            return (
              <React.Fragment key={line.id}>
                <TableRow className="border-border/60 hover:bg-transparent">
                  <TableCell colSpan={3 + columns.length} className="p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="text-xs font-semibold">
                        {itemName} · Service
                      </h4>
                      {issuedSource && (
                        <p className="text-muted-foreground text-xs">
                          {issuedServiceAccessorySummary(issuedSource)}
                        </p>
                      )}
                      <SalesOrderSlipAccessoryPicker
                        items={accessories}
                        selectedIds={selectedIds}
                        required={lineAccessoriesRequired}
                        noAccessoriesUsed={entry.noAccessories}
                        onNoAccessoriesChange={(checked) =>
                          update(line.id, {
                            noAccessories: checked,
                            accessories: checked ? {} : entry.accessories,
                          })
                        }
                        onToggle={(id, checked) =>
                          update(line.id, {
                            noAccessories: false,
                            accessories: checked
                              ? {
                                  ...entry.accessories,
                                  [id]: entry.accessories[id] ?? {},
                                }
                              : Object.fromEntries(
                                  Object.entries(entry.accessories).filter(
                                    ([key]) => key !== id
                                  )
                                ),
                          })
                        }
                      />
                      {missingChoice && (
                        <p className="text-destructive text-xs">
                          Tag accessories or mark none used.
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {!express && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive size-7"
                        aria-label={`Remove ${itemName} service`}
                        onClick={() => remove(line.id)}
                      >
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
                {selectedIds.length > 0 && (
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead />
                    <TableHead className="pl-6">Accessory Name</TableHead>
                    <TableHead className="text-center">To Issue</TableHead>
                    {columns.map((column) => (
                      <TableHead
                        key={column.facilityId}
                        className="text-center"
                      >
                        {column.facilityName}
                      </TableHead>
                    ))}
                    <TableHead />
                  </TableRow>
                )}
                {selectedIds.map((accessoryId) => {
                  const accessory = accessories.find(
                    (item) => item.id === accessoryId
                  );
                  const values = entry.accessories[accessoryId] ?? {};
                  const name = accessory?.skuName ?? accessoryId;
                  return (
                    <TableRow key={accessoryId} className="border-border/60">
                      <TableCell />
                      <TableCell className="pl-6 text-xs font-medium">
                        {name}{" "}
                        <span className="text-muted-foreground font-normal">
                          · {accessory?.uom ?? "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-xs font-medium tabular-nums">
                        {formatInventoryQtyForDisplay(allocationTotal(values))}
                      </TableCell>
                      {columns.map((column) => {
                        const available = slipFacilityAvailableQty(
                          accessoryId,
                          column.facilityId,
                          undefined,
                          inventory
                        );
                        const qty = values[column.facilityId] ?? "";
                        return (
                          <TableCell
                            key={column.facilityId}
                            className="text-center text-xs tabular-nums"
                          >
                            <QtyCell
                              value={qty}
                              available={available}
                              error={slipFacilityQtyError(qty, available)}
                              label={`${column.facilityName} quantity for ${name} under ${itemName}`}
                              accent={accent}
                              onChange={(next) =>
                                update(line.id, {
                                  accessories: {
                                    ...entry.accessories,
                                    [accessoryId]: {
                                      ...values,
                                      [column.facilityId]: next,
                                    },
                                  },
                                })
                              }
                            />
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive size-7"
                          aria-label={`Remove accessory ${name}`}
                          onClick={() =>
                            update(line.id, {
                              accessories: Object.fromEntries(
                                Object.entries(entry.accessories).filter(
                                  ([key]) => key !== accessoryId
                                )
                              ),
                            })
                          }
                        >
                          <X className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
