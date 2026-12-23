"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { StatusBadge } from "@/components/ui/status-badge";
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
import type { SlipKnownFacility } from "@/features/sales-order/model/sales-slip-create";
import type { Item } from "@/features/item/model/item.types";
import {
  createSalesOrderBill,
  createSalesOrderSlip,
  previewSalesOrderBill,
} from "@/features/sales-order/api/sales-fulfillment";
import { SalesOrderIssueLines } from "@/features/sales-order/components/sales-order-issue-lines";
import {
  extraSlipAccessoriesFromDraft,
  issueDraftError,
  issueLinesFromDraft,
  type IssueDraft,
} from "@/features/sales-order/model/sales-issue-draft";
import {
  salesDateToday,
  serviceChargeAmountReady,
  type BillingPreview,
  type FinalOrderRequest,
  type SlipDetail,
} from "@/features/sales-order/model/sales-fulfillment";
import {
  allocationTotal,
  expressBillLines,
  expressSplitIncomplete,
  issuedUnbilledServiceSources,
  slipCreateTotals,
  slipFacilityAvailableQty,
  slipFacilityColumns,
  slipFacilityQtyError,
  slipLinePendingQty,
  slipPendingQtyError,
} from "@/features/sales-order/model/sales-slip-create";
import {
  salesOrderLineIsService,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type FulfillmentMode =
  "dc" | "sample" | "regular" | "review" | "combine" | "express";

type Props = {
  mode: FulfillmentMode;
  order: SalesOrderDetail;
  slipIds: string[];
  slipNumbers?: readonly string[];
  selectedLineIds?: readonly string[];
  inventory: IssueStock[];
  items: Item[];
  cartLines?: readonly SalesCartLine[];
  facilities?: readonly SlipKnownFacility[];
  issuedSlips?: readonly SlipDetail[];
  onClose: () => void;
  onSaved: (finalOrderId?: string) => Promise<void>;
};

const labels: Record<FulfillmentMode, string> = {
  dc: "Create DC Slip",
  sample: "Create Sample Slip",
  regular: "Create Regular Slip",
  review: "Review Billing",
  combine: "Combine Billing",
  express: "Express Bill",
};

const CREATE_TITLES: Record<"dc" | "sample" | "regular", string> = {
  dc: "New DC",
  sample: "New SMP",
  regular: "New REG",
};

const PREVIEW_REFRESH_MS = 300;

function serviceChargesReady(request: FinalOrderRequest): boolean {
  return (request.service_charges ?? []).every((charge) =>
    serviceChargeAmountReady(String(charge.amount))
  );
}

function isoDate(value: Date | undefined): string {
  if (!value) return "";
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseIsoDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return new Date(`${value}T00:00:00`);
}

function billingSourceLabel(
  line: BillingPreview["lines"][number],
  backToAllocation: boolean
): string {
  if (line.source_number) {
    return formatSalesOrderNumberForDisplay(line.source_number);
  }
  if (line.source_kind === "service") return "Service";
  if (backToAllocation) return "New REG";
  return "Unissued stock";
}

function BillingReview({
  preview,
  request,
  backToAllocation,
  onChangeAmount,
  onAmountBlur,
}: {
  preview: BillingPreview;
  request: FinalOrderRequest;
  backToAllocation: boolean;
  onChangeAmount: (lineId: string, amount: string) => void;
  onAmountBlur: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="border-border/60 max-h-[50dvh] overflow-auto rounded-md border">
        <Table aria-label="Items to bill">
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="text-right">To bill</TableHead>
              <TableHead className="text-right">Unit rate</TableHead>
              <TableHead className="text-right">Amount (incl. GST)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {preview.lines.map((line, index) => {
              const name = line.item_name ?? line.item_id;
              const service = line.source_kind === "service";
              const editableAmount =
                line.remaining_service_amount !== null &&
                !line.service_amount_locked;
              return (
                <TableRow
                  key={`${line.sales_order_line_id}-${line.sales_slip_line_id ?? "direct"}-${index}`}
                >
                  <TableCell className="font-medium whitespace-normal">
                    {name}
                  </TableCell>
                  <TableCell>
                    {billingSourceLabel(line, backToAllocation)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {service
                      ? "—"
                      : `${formatInventoryQtyForDisplay(line.qty)}${
                          line.uom ? ` ${line.uom}` : ""
                        }`}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {service ? "—" : formatSalesMoney(line.unit_price)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {editableAmount ? (
                      <div className="ml-auto w-32">
                        <Input
                          aria-label={`Billing amount for ${name}`}
                          className="text-right"
                          inputMode="decimal"
                          value={String(
                            request.service_charges?.find(
                              (charge) =>
                                charge.sales_order_line_id ===
                                line.sales_order_line_id
                            )?.amount ?? line.line_total
                          )}
                          onChange={(event) =>
                            onChangeAmount(
                              line.sales_order_line_id,
                              event.target.value
                            )
                          }
                          onBlur={onAmountBlur}
                        />
                        <p className="text-muted-foreground mt-1 text-xs whitespace-normal">
                          Up to {formatSalesMoney(line.line_total)}
                        </p>
                      </div>
                    ) : (
                      formatSalesMoney(line.line_total)
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <dl className="ml-auto grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-right text-sm tabular-nums">
        <dt className="font-semibold">Total (incl. GST)</dt>
        <dd className="font-semibold">
          {formatSalesMoney(preview.total_amount)}
        </dd>
      </dl>
      {preview.closes_order && (
        <p className="text-muted-foreground text-sm">
          This bill completes the Sales Order.
        </p>
      )}
    </div>
  );
}

export function SalesOrderFulfillmentDialog({
  mode,
  order,
  slipIds,
  slipNumbers = [],
  selectedLineIds,
  inventory,
  items,
  cartLines,
  facilities,
  issuedSlips,
  onClose,
  onSaved,
}: Props) {
  const createMode =
    mode === "dc" || mode === "sample" || mode === "regular"
      ? mode
      : mode === "combine" || mode === "express"
        ? "regular"
        : null;
  const expressLines =
    mode === "express" ? expressBillLines(order.lines, cartLines) : null;
  const [draft, setDraft] = React.useState<IssueDraft>(() =>
    Object.fromEntries(
      (mode === "express"
        ? expressBillLines(order.lines, cartLines).map((line) => line.id)
        : (selectedLineIds ?? order.lines.map((line) => line.id))
      )
        .filter(
          (id) =>
            mode !== "sample" ||
            order.lines.some(
              (line) => line.id === id && !salesOrderLineIsService(line)
            )
        )
        .map((id) => [
          id,
          { allocations: {}, noAccessories: false, accessories: {} },
        ])
    )
  );
  const [date] = React.useState(salesDateToday);
  const [returnDate, setReturnDate] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [request, setRequest] = React.useState<FinalOrderRequest | null>(null);
  const [preview, setPreview] = React.useState<BillingPreview | null>(null);
  const [previewCurrent, setPreviewCurrent] = React.useState(false);
  const [error, setError] = React.useState("");
  const [idempotencyKey] = React.useState(() => crypto.randomUUID());
  const previewTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewSeq = React.useRef(0);
  const requestRef = React.useRef<FinalOrderRequest | null>(null);
  const isSlip = mode === "dc" || mode === "sample";
  const lines =
    expressLines ??
    order.lines.filter(
      (line) =>
        (selectedLineIds === undefined || selectedLineIds.includes(line.id)) &&
        (mode !== "sample" || !salesOrderLineIsService(line))
    );
  const visibleLines = lines.filter((line) => draft[line.id]);
  const cartById = new Map((cartLines ?? []).map((line) => [line.id, line]));
  const columns = slipFacilityColumns(cartLines, inventory, facilities);
  const totals = slipCreateTotals(visibleLines, draft, columns);
  const issuedServiceSources =
    mode === "express"
      ? issuedUnbilledServiceSources(issuedSlips ?? [])
      : mode === "combine"
        ? issuedUnbilledServiceSources(
            (issuedSlips ?? []).filter((slip) => slipIds.includes(slip.id))
          )
        : new Map();
  const issuedSlipLineIds = new Map(
    [...issuedServiceSources].map(([lineId, source]) => [
      lineId,
      source.slipLineId,
    ])
  );
  const directLines = issueLinesFromDraft(
    lines,
    draft,
    new Set(issuedServiceSources.keys())
  );
  const extraSlipAccessories = extraSlipAccessoriesFromDraft(
    lines,
    draft,
    issuedSlipLineIds
  );
  const accessoriesRequired = mode !== "sample";
  const backToAllocation =
    mode === "regular" || mode === "combine" || mode === "express";
  const slipReview = mode === "review";
  const startedSlipReview = React.useRef(false);
  const hasAllocationError = visibleLines.some((line) => {
    const entry = draft[line.id];
    if (!entry) return false;
    if (salesOrderLineIsService(line)) {
      const issued = issuedServiceSources.has(line.id);
      if (
        accessoriesRequired &&
        !issued &&
        !entry.noAccessories &&
        Object.keys(entry.accessories).length === 0
      ) {
        return true;
      }
      if (
        issued &&
        Object.keys(entry.accessories).some(
          (itemId) =>
            !isPositiveInventoryQty(
              allocationTotal(entry.accessories[itemId] ?? {})
            )
        )
      ) {
        return true;
      }
      return Object.entries(entry.accessories).some(([itemId, values]) =>
        columns.some((column) =>
          Boolean(
            slipFacilityQtyError(
              values[column.facilityId] ?? "",
              slipFacilityAvailableQty(
                itemId,
                column.facilityId,
                undefined,
                inventory
              )
            )
          )
        )
      );
    }
    const cartLine = cartById.get(line.id);
    const pending = slipLinePendingQty(line, cartLine);
    const allocated = allocationTotal(entry.allocations);
    if (slipPendingQtyError(allocated, pending)) {
      return true;
    }
    if (mode === "express" && expressSplitIncomplete(allocated, pending)) {
      return true;
    }
    return columns.some((column) =>
      Boolean(
        slipFacilityQtyError(
          entry.allocations[column.facilityId] ?? "",
          slipFacilityAvailableQty(
            line.itemId,
            column.facilityId,
            cartLine,
            inventory
          )
        )
      )
    );
  });
  const hasBillableIssuedSlips =
    mode === "express" && (issuedSlips?.length ?? 0) > 0;
  const hasDirectBillableQty =
    visibleLines.length > 0 &&
    (isPositiveInventoryQty(totals.totalQty) ||
      visibleLines.some(salesOrderLineIsService));
  const expressHasNothingToBill =
    mode === "express" &&
    issuedSlips !== undefined &&
    !hasBillableIssuedSlips &&
    visibleLines.length === 0;
  const canConfirmCreate =
    !busy &&
    !hasAllocationError &&
    (mode !== "express" || issuedSlips !== undefined) &&
    (mode === "express"
      ? hasBillableIssuedSlips || hasDirectBillableQty
      : visibleLines.length > 0 &&
        (isPositiveInventoryQty(totals.totalQty) ||
          visibleLines.some(salesOrderLineIsService))) &&
    (mode !== "sample" || Boolean(returnDate));

  const perform = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(userFacingApiMessage(failure));
    } finally {
      setBusy(false);
    }
  };
  const completed = async (message: string, finalOrderId?: string) => {
    toast.success(message);
    await onSaved(finalOrderId);
    onClose();
  };
  const clearPreviewTimer = () => {
    if (previewTimer.current == null) return;
    clearTimeout(previewTimer.current);
    previewTimer.current = null;
  };
  const loadPreview = async (body: FinalOrderRequest) => {
    const seq = ++previewSeq.current;
    requestRef.current = body;
    setRequest(body);
    setPreviewCurrent(false);
    setBusy(true);
    setError("");
    try {
      const result = await previewSalesOrderBill(order.id, body);
      if (seq !== previewSeq.current) return;
      setPreview(result);
      setPreviewCurrent(true);
    } catch (failure) {
      if (seq !== previewSeq.current) return;
      setError(userFacingApiMessage(failure));
    } finally {
      if (seq === previewSeq.current) setBusy(false);
    }
  };
  const schedulePreview = (body: FinalOrderRequest) => {
    clearPreviewTimer();
    if (!serviceChargesReady(body)) return;
    previewTimer.current = setTimeout(() => {
      previewTimer.current = null;
      void loadPreview(body);
    }, PREVIEW_REFRESH_MS);
  };
  const flushPreview = () => {
    if (previewTimer.current == null) return;
    const body = requestRef.current;
    if (!body || !serviceChargesReady(body)) return;
    clearPreviewTimer();
    void loadPreview(body);
  };
  const review = async (body: FinalOrderRequest) => {
    clearPreviewTimer();
    await loadPreview(body);
  };
  React.useEffect(() => () => clearPreviewTimer(), []);
  const submit = async () => {
    if (!date) {
      setError("Enter a date.");
      return;
    }
    const draftError = issueDraftError(draft);
    if (draftError) {
      setError(draftError);
      return;
    }
    if (isSlip) {
      if (!directLines.length) {
        setError("Select at least one line to issue.");
        return;
      }
      if (mode === "sample" && !returnDate) {
        setError("Enter an expected return date.");
        return;
      }
      await perform(async () => {
        const saved = await createSalesOrderSlip(order.id, {
          kind: mode,
          issue_date: date,
          expected_return_date: returnDate || null,
          remarks: null,
          lines: directLines,
          idempotency_key: idempotencyKey,
        });
        await completed(
          `${formatSalesOrderNumberForDisplay(saved.slip_number)} issued`
        );
      });
      return;
    }
    if (mode === "regular" && directLines.length === 0) {
      setError("Select at least one line to bill.");
      return;
    }
    if (
      mode === "combine" &&
      directLines.length === 0 &&
      slipIds.length === 0
    ) {
      setError("Select at least one line to bill.");
      return;
    }
    await review({
      billing_scope: mode === "express" ? "sales_order" : "slip",
      bill_date: date,
      slip_ids: mode === "regular" || mode === "express" ? [] : slipIds,
      direct_lines: directLines,
      ...((mode === "express" || mode === "combine") &&
      extraSlipAccessories.length > 0
        ? { extra_slip_accessories: extraSlipAccessories }
        : {}),
      idempotency_key: idempotencyKey,
    });
  };

  React.useEffect(() => {
    if (!slipReview || startedSlipReview.current) return;
    startedSlipReview.current = true;
    const body: FinalOrderRequest = {
      billing_scope: "slip",
      bill_date: date,
      slip_ids: slipIds,
      direct_lines: [],
      idempotency_key: idempotencyKey,
    };
    requestRef.current = body;
    setRequest(body);
    setPreviewCurrent(false);
    setBusy(true);
    setError("");
    const seq = ++previewSeq.current;
    void previewSalesOrderBill(order.id, body)
      .then((result) => {
        if (seq !== previewSeq.current) return;
        setPreview(result);
        setPreviewCurrent(true);
      })
      .catch((failure: unknown) => {
        if (seq !== previewSeq.current) return;
        setError(userFacingApiMessage(failure));
      })
      .finally(() => {
        if (seq === previewSeq.current) setBusy(false);
      });
  }, [date, idempotencyKey, order.id, slipIds, slipReview]);

  const createBody = createMode && !preview && (
    <div className="min-w-0 space-y-4 p-5">
      <div className="border-border/50 flex flex-wrap items-center justify-between gap-3 border-b pr-8 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">
              {CREATE_TITLES[createMode]}
            </h3>
            {createMode === "regular" && (
              <Badge className={STATUS_TONE.indigo}>Regular Slip</Badge>
            )}
            <StatusBadge
              status="Open"
              compact
              className="inline-flex h-5 !py-0"
            />
          </div>
          <p className="text-muted-foreground text-xs">
            {visibleLines.length} selected{" "}
            {visibleLines.length === 1 ? "item" : "items"}
            {columns.length > 0
              ? ` · Allocate quantities across ${columns
                  .map((column) => column.facilityName)
                  .join(" and ")}`
              : ""}
          </p>
        </div>
        {createMode === "sample" && (
          <DatePicker
            date={parseIsoDate(returnDate)}
            onChange={(next) => setReturnDate(isoDate(next))}
            placeholder="Follow-up date *"
            aria-label="Sample follow-up date (required)"
            calendarLabel="Sample follow-up date"
            className="h-7 text-xs"
          />
        )}
      </div>
      {mode === "combine" && slipIds.length > 0 && (
        <p className="text-muted-foreground text-xs">
          Selected issued slips will be included in Review Billing without
          deducting their stock again.
        </p>
      )}
      {mode === "express" && (
        <p className="text-muted-foreground text-xs">
          Eligible issued slips are included automatically. Enter a quantity for
          either facility. Express Bill fills the remaining quantity in the
          other facility.
        </p>
      )}
      <SalesOrderIssueLines
        lines={lines}
        cartLines={cartLines}
        inventory={inventory}
        items={items}
        columns={columns}
        draft={draft}
        accent={createMode === "regular" ? "regular" : "dc"}
        accessoriesRequired={accessoriesRequired}
        express={mode === "express"}
        issuedServiceSources={issuedServiceSources}
        onChange={setDraft}
      />
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-xs tabular-nums">
          {columns.map((column) => (
            <span key={column.facilityId}>
              {column.facilityName}:{" "}
              <strong className="text-foreground">
                {formatInventoryQtyForDisplay(
                  totals.byFacility[column.facilityId] ?? "0"
                )}
              </strong>
            </span>
          ))}
          <span>
            Total Qty:{" "}
            <strong className="text-foreground">
              {formatInventoryQtyForDisplay(totals.totalQty)}
            </strong>
          </span>
          <span>
            Items:{" "}
            <strong className="text-foreground">{totals.itemCount}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {expressHasNothingToBill && (
            <span className="text-muted-foreground text-xs">
              Nothing on this order can be billed. Issued quantities have been
              returned or already billed.
            </span>
          )}
          {hasAllocationError && (
            <span className="text-destructive flex items-center gap-1 text-xs">
              <AlertCircle className="h-3.5 w-3.5" />
              {mode === "express"
                ? "Allocate the full remaining quantity"
                : "Fix invalid allocations"}
            </span>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="h-8 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            variant={createMode === "regular" ? "saveSubmit" : "default"}
            disabled={!canConfirmCreate}
            onClick={() => void submit()}
            className="h-8 text-xs"
          >
            {busy
              ? "Working…"
              : createMode === "dc"
                ? "Confirm & Issue DC"
                : createMode === "sample"
                  ? "Confirm Sample Slip"
                  : "Review Billing"}
          </Button>
        </div>
      </div>
    </div>
  );

  const selectedSlipLabel = (
    slipNumbers.length > 0
      ? slipNumbers
      : [
          ...new Set(
            (preview?.lines ?? [])
              .map((line) => line.source_number)
              .filter((value): value is string => Boolean(value))
          ),
        ]
  )
    .map((value) => formatSalesOrderNumberForDisplay(value))
    .join(", ");

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent
        className={cn(
          createMode && !preview
            ? "border-border/60 bg-background/85 max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto border p-0 backdrop-blur-xl sm:max-w-[calc(100vw-2rem)] xl:max-w-6xl"
            : "border-border/60 bg-background/85 max-h-[calc(100dvh-2rem)] overflow-y-auto border backdrop-blur-xl sm:max-w-[calc(100vw-2rem)] xl:max-w-6xl"
        )}
      >
        {createMode && !preview ? (
          <>
            <DialogTitle className="sr-only">{labels[mode]}</DialogTitle>
            {createBody}
          </>
        ) : (
          <>
            <DialogHeader className="pr-8">
              <DialogTitle>Review Billing</DialogTitle>
              <DialogDescription>
                One Billed Final Order will be created for the lines below.
                {selectedSlipLabel
                  ? ` Selected slips: ${selectedSlipLabel}.`
                  : ""}
              </DialogDescription>
            </DialogHeader>
            {preview && request ? (
              <BillingReview
                preview={preview}
                request={request}
                backToAllocation={backToAllocation}
                onChangeAmount={(lineId, amount) => {
                  const next = {
                    ...request,
                    service_charges: [
                      ...(request.service_charges ?? []).filter(
                        (charge) => charge.sales_order_line_id !== lineId
                      ),
                      { sales_order_line_id: lineId, amount },
                    ],
                  };
                  requestRef.current = next;
                  setRequest(next);
                  setPreviewCurrent(false);
                  schedulePreview(next);
                }}
                onAmountBlur={flushPreview}
              />
            ) : busy ? (
              <LoadingState label="Loading billing preview…" />
            ) : null}
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}{" "}
                {slipReview && !preview && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void review({
                        billing_scope: "slip",
                        bill_date: date,
                        slip_ids: slipIds,
                        direct_lines: [],
                        idempotency_key: idempotencyKey,
                      })
                    }
                  >
                    Retry preview
                  </Button>
                )}
              </p>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (preview && backToAllocation) {
                    clearPreviewTimer();
                    previewSeq.current += 1;
                    setPreview(null);
                    setPreviewCurrent(false);
                    setBusy(false);
                    return;
                  }
                  onClose();
                }}
              >
                {preview && backToAllocation ? "Back to New REG" : "Cancel"}
              </Button>
              {preview && request ? (
                <Button
                  variant="saveSubmit"
                  disabled={busy || !previewCurrent}
                  onClick={() =>
                    void perform(async () => {
                      const saved = await createSalesOrderBill(
                        order.id,
                        request
                      );
                      await completed(
                        `Final Order ${saved.final_order_number} created`,
                        saved.id
                      );
                    })
                  }
                >
                  {busy ? "Working…" : "Create Billed Final Order"}
                </Button>
              ) : null}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
