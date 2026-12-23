"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RemarksTableCell } from "@/components/shared/remarks-table-cell";
import type {
  QuotationSplitPreviewTableGroup,
  QuotationSplitPreviewTableLine,
} from "@/features/quotation/model/quotation-split-preview";
import { REMARKS_TABLE_CELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const PREVIEW_CARD_SHELL_CLASS =
  "space-y-3 overflow-hidden rounded-lg border border-border/60 bg-background/35 p-4 backdrop-blur-md";
const PREVIEW_TABLE_SHELL_CLASS =
  "overflow-x-auto rounded-md border border-border/60";

type QuotationSplitPreviewStackProps = {
  combined: QuotationSplitPreviewTableLine[];
  bySplit: QuotationSplitPreviewTableGroup[];
  enableGstBreakdown?: boolean;
};

export function QuotationSplitPreviewStack({
  combined,
  bySplit,
  enableGstBreakdown = false,
}: QuotationSplitPreviewStackProps) {
  const [activeSplitIdx, setActiveSplitIdx] = React.useState(0);

  const splitKeysSignature = bySplit.map((group) => group.splitKey).join("\0");

  React.useEffect(() => {
    setActiveSplitIdx(0);
  }, [splitKeysSignature]);

  if (combined.length === 0 && bySplit.length === 0) {
    return null;
  }

  const safeIdx =
    bySplit.length === 0 ? 0 : Math.min(activeSplitIdx, bySplit.length - 1);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold">Split preview</h3>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {combined.length > 0 ? (
          <SplitPreviewTableCard
            title="Combined"
            lines={combined}
            qtyColumnLabel="Qty"
            showRemarks
            showGstBreakdown={enableGstBreakdown}
          />
        ) : (
          <div aria-hidden className="hidden lg:block" />
        )}

        {bySplit.length > 0 ? (
          <div
            className="relative"
            style={{
              marginBottom: `${Math.min(bySplit.length - 1, 3) * 10}px`,
            }}
          >
            {bySplit.map((group, index) => {
              const offset =
                (index - safeIdx + bySplit.length) % bySplit.length;
              const isFront = offset === 0;
              if (offset > 3) return null;

              return (
                <div
                  key={group.splitKey}
                  role={isFront ? undefined : "button"}
                  tabIndex={isFront ? undefined : 0}
                  onClick={() => {
                    if (!isFront) setActiveSplitIdx(index);
                  }}
                  onKeyDown={(event) => {
                    if (isFront) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActiveSplitIdx(index);
                    }
                  }}
                  style={{
                    zIndex: bySplit.length - offset,
                    transform: `translateY(${offset * 10}px) scale(${1 - offset * 0.025})`,
                  }}
                  className={cn(
                    PREVIEW_CARD_SHELL_CLASS,
                    "transition-all duration-200",
                    isFront
                      ? "bg-background relative shadow-lg"
                      : "bg-background pointer-events-auto absolute inset-0 cursor-pointer shadow-md"
                  )}
                >
                  <SplitStackCardHeader
                    group={group}
                    isFront={isFront}
                    splitIndex={safeIdx}
                    splitCount={bySplit.length}
                    onPrevious={() =>
                      setActiveSplitIdx(
                        (safeIdx - 1 + bySplit.length) % bySplit.length
                      )
                    }
                    onNext={() =>
                      setActiveSplitIdx((safeIdx + 1) % bySplit.length)
                    }
                  />
                  <div
                    className={cn(
                      PREVIEW_TABLE_SHELL_CLASS,
                      isFront ? "" : "opacity-0"
                    )}
                    aria-hidden={!isFront}
                  >
                    <SplitPreviewLinesTable
                      lines={group.lines}
                      qtyColumnLabel="Split qty"
                      showRemarks={false}
                      showGstBreakdown={false}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SplitStackCardHeader({
  group,
  isFront,
  splitIndex,
  splitCount,
  onPrevious,
  onNext,
}: {
  group: QuotationSplitPreviewTableGroup;
  isFront: boolean;
  splitIndex: number;
  splitCount: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-sm font-semibold">{group.splitKey}</span>
        <Badge variant="outline" className="shrink-0 text-[11px]">
          {group.lines.length} item(s)
        </Badge>
      </div>
      {isFront && splitCount > 1 ? (
        <div className="flex shrink-0 items-center gap-1">
          <span className="text-muted-foreground mr-1 text-[11px] tabular-nums">
            {splitIndex + 1}/{splitCount}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="border-foreground/20 size-7 border dark:border-white/15"
            onClick={(event) => {
              event.stopPropagation();
              onPrevious();
            }}
            aria-label="Previous split"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="border-foreground/20 size-7 border dark:border-white/15"
            onClick={(event) => {
              event.stopPropagation();
              onNext();
            }}
            aria-label="Next split"
          >
            <ChevronRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function SplitPreviewTableCard({
  title,
  lines,
  qtyColumnLabel,
  showRemarks,
  showGstBreakdown = false,
}: {
  title: string;
  lines: QuotationSplitPreviewTableLine[];
  qtyColumnLabel: string;
  showRemarks: boolean;
  showGstBreakdown?: boolean;
}) {
  return (
    <div className={PREVIEW_CARD_SHELL_CLASS}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{title}</span>
        <Badge variant="outline" className="text-[11px]">
          {lines.length} item(s)
        </Badge>
      </div>
      <div className={PREVIEW_TABLE_SHELL_CLASS}>
        <SplitPreviewLinesTable
          lines={lines}
          qtyColumnLabel={qtyColumnLabel}
          showRemarks={showRemarks}
          showGstBreakdown={showGstBreakdown}
        />
      </div>
    </div>
  );
}

function SplitPreviewLinesTable({
  lines,
  qtyColumnLabel,
  showRemarks,
  showGstBreakdown = false,
}: {
  lines: QuotationSplitPreviewTableLine[];
  qtyColumnLabel: string;
  showRemarks: boolean;
  showGstBreakdown?: boolean;
}) {
  return (
    <Table className="w-full table-fixed">
      <TableHeader>
        <TableRow className="border-border/60 hover:bg-transparent">
          <TableHead className="!text-left text-xs">Item</TableHead>
          <TableHead className="w-20 text-xs">{qtyColumnLabel}</TableHead>
          <TableHead className="w-24 text-right text-xs">Price</TableHead>
          <TableHead className="w-24 text-right text-xs">Amount</TableHead>
          {showGstBreakdown ? (
            <>
              <TableHead className="w-20 text-center text-xs">
                GST rate
              </TableHead>
              <TableHead className="w-24 text-center text-xs">
                GST value
              </TableHead>
            </>
          ) : null}
          {showRemarks ? (
            <TableHead
              className={cn("!text-left text-xs", REMARKS_TABLE_CELL_CLASS)}
            >
              Remarks
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((line) => (
          <TableRow key={line.rowId} className="border-border/60">
            <TableCell className="!text-left text-xs font-medium">
              {line.itemLabel}
            </TableCell>
            <TableCell className="text-xs tabular-nums">
              {line.qtyDisplay}
            </TableCell>
            <TableCell className="text-right text-xs tabular-nums">
              {line.priceDisplay}
            </TableCell>
            <TableCell className="text-right text-xs font-medium tabular-nums">
              {line.amountDisplay}
            </TableCell>
            {showGstBreakdown ? (
              <>
                <TableCell className="text-center text-xs tabular-nums">
                  {line.gstRateDisplay ?? "—"}
                </TableCell>
                <TableCell className="text-center text-xs tabular-nums">
                  {line.gstValueDisplay ?? "—"}
                </TableCell>
              </>
            ) : null}
            {showRemarks ? (
              <RemarksTableCell
                remarks={
                  line.remarksDisplay === "—" ? null : line.remarksDisplay
                }
                cellClassName={cn(
                  "text-muted-foreground text-xs",
                  REMARKS_TABLE_CELL_CLASS
                )}
                maxWidthClass="max-w-full"
              />
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
