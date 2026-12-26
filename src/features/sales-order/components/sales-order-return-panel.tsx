"use client";

import { useMemo, useState } from "react";
import { ArrowDownLeft, Plus, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { closeFullyReturnedSampleFollowUps } from "@/features/sales-order/api/close-sample-return-follow-ups";
import { recordSalesReturn } from "@/features/sales-order/api/record-sales-order-action";
import { SalesRequestReviewDialog } from "@/features/sales-order/components/sales-request-review-dialog";
import {
  getFinalOrder,
  listSalesOrderFinalOrders,
  listSalesOrderSlips,
} from "@/features/sales-order/api/sales-fulfillment";
import {
  remainingSalesReturnQtyByItem,
  salesReturnExceedsBilledMessage,
} from "@/features/sales-order/model/sales-order-return-eligibility";
import { salesDateToday } from "@/features/sales-order/model/sales-fulfillment";
import { stockReturnFormSchema } from "@/features/sales-order/model/sales-order-record-actions";
import { salesOrderReturnRefusalMessage } from "@/features/sales-order/model/sales-order-return-refusal";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import {
  nextOpenReturnPair,
  openReturnFacilities,
  openReturnItems,
  resolveReturnPair,
  takenReturnPairKeys,
} from "@/features/sales-order/model/sales-order-return-uniqueness";
import {
  salesOrderLineIsService,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { createQueryKey } from "@/lib/query/query-keys";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { ADD_ROW_ICON_BUTTON_CLASS } from "@/lib/status-styles";

const FIELD_CLASS = "border-border/60 bg-background/40 h-8 text-xs md:text-xs";
const MAX_RETURN_LINES = 100;

type ReturnDraftLine = {
  key: string;
  itemId: string;
  facilityId: string;
  quantity: string;
};

function isoDate(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function createEmptyReturnLine(): ReturnDraftLine {
  return {
    key: `return-${crypto.randomUUID()}`,
    itemId: "",
    facilityId: "",
    quantity: "",
  };
}

function lineFieldLabel(base: string, index: number): string {
  return index === 0 ? base : `${base} for line ${index + 1}`;
}

export function SalesOrderReturnPanel({
  order,
  bypassApproval = false,
  directory,
  onClose,
  onSaved,
}: {
  order: SalesOrderDetail;
  bypassApproval?: boolean;
  directory: FacilityBreakdownDirectory;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [kind, setKind] = useState<"material_return" | "sales_return">(
    "material_return"
  );
  const [date, setDate] = useState(salesDateToday());
  const [lines, setLines] = useState<ReturnDraftLine[]>(() => [
    createEmptyReturnLine(),
  ]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<{
    date: string;
    lines: { item: string; facility: string; quantity: string }[];
    payload: {
      kind: "sales_return";
      return_date: string;
      remarks: null;
      idempotency_key: string;
      lines: { item_id: string; facility_id: string; qty: string }[];
    };
  } | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID()
  );
  const slips = useQuery({
    queryKey: createQueryKey("sales-orders", order.id, "slips", 0),
    queryFn: () => listSalesOrderSlips(order.id),
  });
  const billedSources = useQuery({
    queryKey: createQueryKey("sales-orders", order.id, "sales-return-sources"),
    enabled: kind === "sales_return",
    queryFn: async () => {
      const lines = [];
      let offset = 0;
      for (;;) {
        const page = await listSalesOrderFinalOrders(order.id, offset);
        const submitted = page.items.filter(
          (entry) => entry.status === "submitted"
        );
        const details = await Promise.all(
          submitted.map((entry) => getFinalOrder(entry.id))
        );
        lines.push(...details.flatMap((detail) => detail.lines));
        offset += page.items.length;
        if (page.items.length === 0 || offset >= page.total) break;
      }
      return remainingSalesReturnQtyByItem(lines);
    },
  });
  const items = useMemo(() => {
    const options = new Map<string, string>();
    for (const line of order.lines) {
      if (!salesOrderLineIsService(line))
        options.set(line.itemId, line.itemName ?? line.skuCode ?? line.itemId);
    }
    for (const slip of slips.data?.items ?? []) {
      for (const line of slip.lines) {
        for (const accessory of line.accessories)
          options.set(accessory.item_id, accessory.item_name);
      }
    }
    return [...options].map(([value, label]) => ({ value, label }));
  }, [order.lines, slips.data?.items]);
  const kindLabel =
    kind === "sales_return" ? "Sales Return" : "Material Return";
  const salesReturnRequest = kind === "sales_return" && !bypassApproval;
  const facilities = directory.locations;
  const defaultItemId = items[0]?.value ?? "";
  const defaultFacilityId = facilities[0]?.id ?? "";
  const itemIds = items.map((item) => item.value);
  const facilityIds = facilities.map((facility) => facility.id);
  const nextPair = nextOpenReturnPair(
    itemIds,
    facilityIds,
    takenReturnPairKeys(lines, defaultItemId, defaultFacilityId)
  );

  const patchLine = (key: string, patch: Partial<ReturnDraftLine>) =>
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line))
    );

  const submit = async () => {
    setError("");
    const parsed = stockReturnFormSchema.safeParse({
      kind,
      date,
      remarks: "",
      lines: lines.map((line) => ({
        itemId: line.itemId || defaultItemId,
        facilityId: line.facilityId || defaultFacilityId,
        quantity: line.quantity.trim(),
      })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the return.");
      return;
    }
    const payload = {
      kind: parsed.data.kind,
      return_date: parsed.data.date,
      remarks: null,
      idempotency_key: idempotencyKey,
      lines: parsed.data.lines.map((line) => ({
        item_id: line.itemId,
        facility_id: line.facilityId,
        qty: line.quantity,
      })),
    };
    if (parsed.data.kind === "sales_return") {
      if (billedSources.isLoading) {
        setError("Wait for the billed quantities to load.");
        return;
      }
      if (billedSources.isError || !billedSources.data) {
        setError("Could not check the billed quantity.");
        return;
      }
      const exceeds = salesReturnExceedsBilledMessage(
        parsed.data.lines,
        items,
        billedSources.data
      );
      if (exceeds) {
        setError(exceeds);
        return;
      }
      if (bypassApproval) {
        await sendReturn(payload, "Sales return recorded.");
        return;
      }
      setReview({
        date: parsed.data.date,
        lines: parsed.data.lines.map((line) => ({
          item:
            items.find((item) => item.value === line.itemId)?.label ??
            line.itemId,
          facility:
            facilities.find((facility) => facility.id === line.facilityId)
              ?.name ?? line.facilityId,
          quantity: formatInventoryQtyForDisplay(line.quantity),
        })),
        payload: { ...payload, kind: "sales_return" },
      });
      return;
    }
    await sendReturn(payload, "Return recorded.");
  };

  const sendReturn = async (
    payload: {
      kind: "material_return" | "sales_return";
      return_date: string;
      remarks: null;
      idempotency_key: string;
      lines: { item_id: string; facility_id: string; qty: string }[];
    },
    recordedMessage: string
  ) => {
    setBusy(true);
    let message = recordedMessage;
    try {
      const result = await recordSalesReturn(order.id, payload);
      if (result.success && result.data.status === "pending_approval")
        message = "Sales return recorded and waiting for approval.";
      else {
        try {
          await closeFullyReturnedSampleFollowUps(order.id);
        } catch (failure) {
          setError(userFacingApiMessage(failure));
        }
      }
    } catch (failure) {
      setError(
        salesOrderReturnRefusalMessage(failure, {
          kind: payload.kind,
          items,
          lines: payload.lines.map((line) => ({
            itemId: line.item_id,
            quantity: line.qty,
          })),
        })
      );
      setReview(null);
      setBusy(false);
      return;
    }
    setReview(null);
    setLines([createEmptyReturnLine()]);
    setIdempotencyKey(crypto.randomUUID());
    setBusy(false);
    await onSaved(message);
  };

  return (
    <div className="border-border/60 bg-background/35 space-y-4 rounded-lg border p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Record Return</h3>
          <Badge variant="outline" className="text-[10px]">
            Sales Order
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close Record Return"
          className="text-muted-foreground hover:text-foreground size-7"
        >
          <X className="size-4" />
        </Button>
      </div>
      {error && (
        <p
          role="alert"
          className="border-destructive/50 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
        >
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-40">Type</TableHead>
              <TableHead className="w-40">Date</TableHead>
              <TableHead className="min-w-48">Item Name</TableHead>
              <TableHead className="min-w-40">Facility</TableHead>
              <TableHead className="w-28">Quantity</TableHead>
              <TableHead className="w-24 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line, index) => {
              const selected = resolveReturnPair(
                line,
                defaultItemId,
                defaultFacilityId
              );
              const selectedItem = selected.itemId;
              const selectedItemLabel =
                items.find((item) => item.value === selectedItem)?.label ?? "";
              const selectedFacilityId = selected.facilityId;
              const selectedFacilityLabel =
                facilities.find(
                  (facility) => facility.id === selectedFacilityId
                )?.name ?? "";
              const taken = takenReturnPairKeys(
                lines.filter((row) => row.key !== line.key),
                defaultItemId,
                defaultFacilityId
              );
              const itemChoices = openReturnItems(
                itemIds,
                facilityIds,
                taken,
                selectedItem
              );
              const facilityChoices = openReturnFacilities(
                selectedItem,
                facilityIds,
                taken,
                selectedFacilityId
              );
              return (
                <TableRow key={line.key}>
                  <TableCell>
                    {index === 0 ? (
                      <Select
                        value={kind}
                        onValueChange={(value) => {
                          if (
                            value === "material_return" ||
                            value === "sales_return"
                          )
                            setKind(value);
                        }}
                      >
                        <SelectTrigger
                          aria-label="Return type"
                          className={`${FIELD_CLASS} w-full`}
                        >
                          <SelectValue>{kindLabel}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="material_return">
                            <span className="flex items-center gap-1.5">
                              <ArrowDownLeft className="size-3.5 text-[var(--status-success-fg)]" />
                              Material Return
                            </span>
                          </SelectItem>
                          <SelectItem value="sales_return">
                            <span className="flex items-center gap-1.5">
                              <ArrowDownLeft className="size-3.5 text-[var(--status-warning-fg)]" />
                              Sales Return
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    {index === 0 ? (
                      <DatePicker
                        date={parseIsoDate(date)}
                        onChange={(next) => {
                          if (next) setDate(isoDate(next));
                        }}
                        aria-label="Return date"
                        calendarLabel="Choose return date"
                        className="text-xs md:text-xs"
                      />
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={selectedItem}
                      onValueChange={(value) => {
                        if (!value) return;
                        const openFacilities = openReturnFacilities(
                          value,
                          facilityIds,
                          taken
                        );
                        patchLine(line.key, {
                          itemId: value,
                          facilityId: openFacilities.includes(
                            selectedFacilityId
                          )
                            ? selectedFacilityId
                            : (openFacilities[0] ?? ""),
                        });
                      }}
                    >
                      <SelectTrigger
                        aria-label={lineFieldLabel("Item", index)}
                        className={`${FIELD_CLASS} w-full`}
                      >
                        <SelectValue placeholder="Select item">
                          {selectedItemLabel}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent
                        align="start"
                        className="w-(--anchor-width) min-w-0"
                      >
                        {items
                          .filter((item) => itemChoices.includes(item.value))
                          .map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={selectedFacilityId}
                      onValueChange={(value) => {
                        if (value) patchLine(line.key, { facilityId: value });
                      }}
                    >
                      <SelectTrigger
                        aria-label={lineFieldLabel("Facility", index)}
                        className={`${FIELD_CLASS} w-full`}
                      >
                        <SelectValue placeholder="Select facility">
                          {selectedFacilityLabel}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent
                        align="start"
                        className="w-(--anchor-width) min-w-0"
                      >
                        {facilities
                          .filter((facility) =>
                            facilityChoices.includes(facility.id)
                          )
                          .map((facility) => (
                            <SelectItem key={facility.id} value={facility.id}>
                              {facility.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      aria-label={lineFieldLabel("Quantity", index)}
                      inputMode="decimal"
                      placeholder="0"
                      value={line.quantity}
                      onChange={(event) =>
                        patchLine(line.key, { quantity: event.target.value })
                      }
                      className={`${FIELD_CLASS} tabular-nums`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {index === lines.length - 1 && (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="secondary"
                          className={ADD_ROW_ICON_BUTTON_CLASS}
                          aria-label="Add line"
                          disabled={
                            busy ||
                            lines.length >= MAX_RETURN_LINES ||
                            nextPair === null
                          }
                          onClick={() => {
                            if (!nextPair) return;
                            setLines((current) => [
                              ...current,
                              {
                                ...createEmptyReturnLine(),
                                itemId: nextPair.itemId,
                                facilityId: nextPair.facilityId,
                              },
                            ]);
                          }}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      )}
                      {lines.length > 1 && (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-destructive"
                          aria-label={`Remove line ${index + 1}`}
                          disabled={busy}
                          onClick={() =>
                            setLines((current) =>
                              current.filter((row) => row.key !== line.key)
                            )
                          }
                        >
                          <X className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          disabled={
            busy ||
            facilities.length === 0 ||
            !defaultItemId ||
            !defaultFacilityId
          }
          onClick={() => void submit()}
          className="h-8 gap-1 px-2.5 text-xs"
        >
          {busy
            ? salesReturnRequest
              ? "Requesting…"
              : "Saving…"
            : salesReturnRequest
              ? "Request"
              : "Record"}
        </Button>
      </div>
      {directory.status === "unavailable" && (
        <p className="text-muted-foreground text-xs">
          Full facility list unavailable. Only facilities already known for this
          order are shown.
        </p>
      )}
      <SalesRequestReviewDialog
        open={review !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setReview(null);
        }}
        title="Review sales return"
        summary="This sales return will wait for approval."
        details={[{ label: "Date", value: review?.date ?? "" }]}
        lines={review?.lines ?? []}
        busy={busy}
        onConfirm={() => {
          if (review) void sendReturn(review.payload, "Return recorded.");
        }}
      />
    </div>
  );
}
