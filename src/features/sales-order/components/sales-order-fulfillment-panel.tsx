"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { SLIP_CREATE_BUTTON_CLASS } from "@/lib/status-styles";
import {
  salesSlipKindCardClass,
  salesSlipKindLabel,
  salesSlipStatusLabel,
} from "@/features/sales-order/model/sales-slip-display";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import type { SalesCartSelection } from "./sales-order-lines-table";
import { SalesCartSummaryView } from "@/features/sales-order/components/sales-cart-summary";
import {
  issueStockFromCart,
  type SalesCart,
  type SalesCartSummary,
} from "@/features/sales-order/model/sales-cart";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Item } from "@/features/item/model/item.types";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { useQuery } from "@tanstack/react-query";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  useSalesFulfillment,
  useSalesSlipDetail,
} from "@/features/sales-order/hooks/use-sales-fulfillment";
import { useSalesOrderReturns } from "@/features/sales-order/hooks/use-sales-order-returns";
import type { SalesOrderReturn } from "@/features/sales-order/model/sales-order-returns";
import {
  SalesOrderFulfillmentDialog,
  type FulfillmentMode,
} from "@/features/sales-order/components/sales-order-fulfillment-dialog";
import { SalesOrderSlipViewDialog } from "@/features/sales-order/components/sales-order-slip-view-dialog";
import {
  slipCanBill,
  slipIsUnbilled,
  type SlipDetail,
} from "@/features/sales-order/model/sales-fulfillment";
import {
  salesOrderLineIsService,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { sellingFinalOrderDetailRoute } from "@/lib/routes/master-routes";

function SlipCard({
  slip,
  selected,
  onSelect,
  onOpen,
}: {
  slip: SlipDetail;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
  onOpen: () => void;
}) {
  return (
    <article className="relative min-w-0">
      {onSelect && (
        <Checkbox
          aria-label={`Select ${slip.slip_number}`}
          checked={selected}
          onCheckedChange={(checked) => onSelect(checked === true)}
          className="absolute top-2 right-2 z-10"
        />
      )}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={`focus-visible:ring-ring flex w-full min-w-0 flex-col gap-1 rounded-lg border px-3 py-2 text-left text-xs transition-colors focus-visible:ring-2 ${onSelect ? "pr-9" : ""} ${salesSlipKindCardClass(slip.kind)}`}
      >
        <span className="font-semibold">{slip.slip_number.toUpperCase()}</span>
        <span>
          {salesSlipKindLabel(slip.kind)} · {salesSlipStatusLabel(slip.status)}
        </span>
      </button>
    </article>
  );
}

function PageControls({
  offset,
  total,
  onChange,
}: {
  offset: number;
  total: number;
  onChange: (offset: number) => void;
}) {
  if (total <= 20 && offset === 0) return null;
  return (
    <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
      <span>{total} records</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={offset === 0}
          onClick={() => onChange(Math.max(0, offset - 20))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={offset + 20 >= total}
          onClick={() => onChange(offset + 20)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export function SalesOrderFulfillmentPanel({
  order,
  items,
  lines,
  hasUnsavedEdits,
  mode,
  setMode,
  selectedLines,
  setSelectedLines,
  selected,
  setSelected,
  cartSummaryOverride,
  facilityDirectory,
}: {
  order: SalesOrderDetail;
  items: Item[];
  lines: (
    cart: SalesCart | undefined,
    selection: SalesCartSelection,
    returns: readonly SalesOrderReturn[],
    returnsReady: boolean,
    returnsFailed: boolean
  ) => React.ReactNode;
  hasUnsavedEdits: boolean;
  mode: FulfillmentMode | null;
  setMode: React.Dispatch<React.SetStateAction<FulfillmentMode | null>>;
  selectedLines: string[];
  setSelectedLines: React.Dispatch<React.SetStateAction<string[]>>;
  selected: string[];
  setSelected: React.Dispatch<React.SetStateAction<string[]>>;
  /** When line edits are unsaved, overrides KPI amounts derived from the Sales Cart API. */
  cartSummaryOverride?: SalesCartSummary;
  facilityDirectory?: FacilityBreakdownDirectory;
}) {
  const router = useRouter();
  const [slipOffset, setSlipOffset] = React.useState(0);
  const [viewingSlipId, setViewingSlipId] = React.useState<string | null>(null);
  const slipDetail = useSalesSlipDetail(viewingSlipId);
  const { cart, slips, inventory, refresh } = useSalesFulfillment(
    order.id,
    slipOffset,
    true,
    true
  );
  const returnsQuery = useSalesOrderReturns(order.id, true);
  const facilitiesQuery = useQuery({
    queryKey: createQueryKey("facilities", "list", "all"),
    queryFn: listAllFacilities,
    staleTime: 60_000,
    retry: false,
  });
  const knownFacilities = [
    ...(facilitiesQuery.data ?? [])
      .filter((facility) => facility.status === "active")
      .map((facility) => ({
        id: facility.id,
        name: facility.name,
        kind: facility.kind,
      })),
    ...(facilityDirectory?.locations ?? []),
  ];
  const actionable = order.status === "confirmed" && !hasUnsavedEdits;
  const unbilled = slips.data?.items.filter(slipIsUnbilled) ?? [];
  const billable = unbilled.filter(slipCanBill);
  const billed =
    slips.data?.items.filter((slip) => !slipIsUnbilled(slip)) ?? [];
  const checkedSlipIds = selected.filter((id) =>
    billable.some((slip) => slip.id === id)
  );
  const issueDisabled = !actionable || !cart.isSuccess;
  const selectableIds =
    cart.data?.lines
      .filter((line) =>
        isPositiveInventoryQty(
          line.supply_type_snapshot === "services"
            ? line.remaining_service_amount
            : line.pending_qty
        )
      )
      .map((line) => line.id) ?? [];
  const checkedLineIds = selectedLines.filter((id) =>
    selectableIds.includes(id)
  );
  const selection: SalesCartSelection = {
    enabled: !issueDisabled,
    selectableIds,
    selectedIds: checkedLineIds,
    onChange: setSelectedLines,
  };
  const hasSampleLines = order.lines.some(
    (line) => checkedLineIds.includes(line.id) && !salesOrderLineIsService(line)
  );
  const combine = checkedLineIds.length > 0;
  const issueStock = [
    ...(inventory.data ?? []),
    ...(cart.data ? issueStockFromCart(cart.data) : []),
  ];
  const onSaved = async (finalOrderId?: string) => {
    setSelected([]);
    setSelectedLines([]);
    await refresh();
    if (finalOrderId) {
      router.push(sellingFinalOrderDetailRoute(finalOrderId));
    }
  };
  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-8">
      <div className="min-w-0 lg:col-span-2">
        {cart.isLoading && (
          <p className="text-muted-foreground text-sm">Loading Sales Cart…</p>
        )}
        {cart.isError && (
          <p role="alert" className="text-destructive text-sm">
            {userFacingApiMessage(cart.error)}{" "}
            <Button
              size="sm"
              variant="outline"
              onClick={() => void cart.refetch()}
            >
              Retry Sales Cart
            </Button>
          </p>
        )}
        {cart.data && (
          <SalesCartSummaryView
            summary={cartSummaryOverride ?? cart.data.summary}
            accessories={cart.data.service_accessories ?? []}
          />
        )}
      </div>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-6 backdrop-blur-md lg:col-start-1 lg:row-start-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Unissued and Unbilled</h3>
            {checkedLineIds.length > 0 && (
              <p className="text-muted-foreground text-xs">
                {checkedLineIds.length} selected
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.regular}`}
              disabled={issueDisabled || !checkedLineIds.length}
              onClick={() => setMode("regular")}
            >
              <FileText />
              Create Regular Slip
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.dc}`}
              disabled={issueDisabled || !checkedLineIds.length}
              onClick={() => setMode("dc")}
            >
              <FileText />
              Create DC Slip
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={`h-7 gap-1.5 text-xs ${SLIP_CREATE_BUTTON_CLASS.sample}`}
              disabled={issueDisabled || !hasSampleLines}
              onClick={() => setMode("sample")}
            >
              <FileText />
              Create Sample Slip
            </Button>
          </div>
        </div>
        {order.status === "draft" && (
          <p className="text-muted-foreground text-sm">
            Confirm the Sales Order before creating slips.
          </p>
        )}
        {hasUnsavedEdits && (
          <p className="text-muted-foreground text-sm">
            Save changes before issuing or billing.
          </p>
        )}
        {inventory.isError && (
          <p role="alert" className="text-destructive text-sm">
            {userFacingApiMessage(inventory.error)}{" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => void inventory.refetch()}
            >
              Retry accessory stock
            </Button>
          </p>
        )}
        {lines(
          cart.data,
          selection,
          returnsQuery.data ?? [],
          returnsQuery.isSuccess,
          returnsQuery.isError
        )}
        <p className="text-muted-foreground text-xs">
          Click available or net issued quantities for a detailed breakdown.
        </p>
      </section>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-3 backdrop-blur-md lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Issued and Unbilled</h3>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            disabled={
              !actionable ||
              !checkedSlipIds.length ||
              (combine && issueDisabled)
            }
            onClick={() => setMode(combine ? "combine" : "review")}
          >
            {combine ? "Combine Billing" : "Review Billing"}
          </Button>
        </div>
        <div className="border-border/60 flex items-center gap-2 border-t pt-3">
          <h4 className="text-xs font-semibold">Slips</h4>
          <Checkbox
            aria-label="Select all unbilled slips"
            disabled={!billable.length || !actionable}
            checked={
              billable.length > 0 && checkedSlipIds.length === billable.length
            }
            indeterminate={
              checkedSlipIds.length > 0 &&
              checkedSlipIds.length < billable.length
            }
            onCheckedChange={(checked) =>
              setSelected(checked ? billable.map((slip) => slip.id) : [])
            }
          />
          {checkedSlipIds.length > 0 && (
            <span className="text-muted-foreground text-xs">
              {checkedSlipIds.length} selected
            </span>
          )}
        </div>
        {slips.isError && (
          <div role="alert" className="text-destructive text-sm">
            {userFacingApiMessage(slips.error)}{" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => void slips.refetch()}
            >
              Retry slips
            </Button>
          </div>
        )}
        <div className="flex max-h-96 flex-col gap-2 overflow-y-auto p-0.5">
          {slips.isLoading ? (
            <p>Loading slips…</p>
          ) : slips.isSuccess && unbilled.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No unbilled slips on this page.
            </p>
          ) : (
            unbilled.map((slip) => (
              <SlipCard
                key={slip.id}
                slip={slip}
                selected={checkedSlipIds.includes(slip.id)}
                onOpen={() => setViewingSlipId(slip.id)}
                onSelect={
                  slipCanBill(slip)
                    ? (checked) =>
                        setSelected((current) =>
                          checked
                            ? [...current, slip.id]
                            : current.filter((id) => id !== slip.id)
                        )
                    : undefined
                }
              />
            ))
          )}
        </div>
      </section>
      <section className="border-border/60 bg-background/35 min-w-0 space-y-3 rounded-lg border p-6 backdrop-blur-md lg:col-start-1 lg:row-start-3">
        <h3 className="text-sm font-semibold">Issued and Billed</h3>
        <div className="grid max-h-56 min-h-12 grid-cols-1 content-start gap-2 overflow-y-auto p-0.5 sm:grid-cols-2 xl:grid-cols-4">
          {slips.isLoading ? (
            <p>Loading slips…</p>
          ) : slips.isSuccess && billed.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No billed slips on this page.
            </p>
          ) : (
            billed.map((slip) => (
              <SlipCard
                key={slip.id}
                slip={slip}
                onOpen={() => setViewingSlipId(slip.id)}
              />
            ))
          )}
        </div>
        <PageControls
          offset={slipOffset}
          total={slips.data?.total ?? 0}
          onChange={(offset) => {
            setSlipOffset(offset);
            setSelected([]);
          }}
        />
      </section>
      {viewingSlipId && (
        <SalesOrderSlipViewDialog
          slip={slipDetail.data ?? null}
          facilities={knownFacilities}
          canReviewBilling={actionable}
          loading={slipDetail.isPending}
          errorMessage={
            slipDetail.isError ? userFacingApiMessage(slipDetail.error) : null
          }
          onRetry={() => void slipDetail.refetch()}
          onReviewBilling={() => {
            setSelected([viewingSlipId]);
            setViewingSlipId(null);
            setMode("review");
          }}
          onClose={() => setViewingSlipId(null)}
        />
      )}
      {mode && (
        <SalesOrderFulfillmentDialog
          mode={mode}
          order={order}
          items={items}
          inventory={issueStock}
          cartLines={cart.data?.lines}
          facilities={knownFacilities}
          issuedSlips={slips.isSuccess ? billable : undefined}
          slipIds={checkedSlipIds}
          slipNumbers={billable
            .filter((slip) => checkedSlipIds.includes(slip.id))
            .map((slip) => slip.slip_number)}
          selectedLineIds={checkedLineIds}
          onSaved={onSaved}
          onClose={() => setMode(null)}
        />
      )}
    </div>
  );
}
