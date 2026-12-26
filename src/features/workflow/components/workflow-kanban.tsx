"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import ReflectiveCard from "@/components/react-bits/ReflectiveCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { resolveProfileImageUrl } from "@/features/profile/lib/profile-image";
import { useKanbanLostCancelReason } from "@/features/workflow/hooks/use-kanban-lost-cancel-reason";
import {
  formatKanbanCreditStatus,
  kanbanCreditStatusTone,
  kanbanLostCancelSource,
  kanbanShowsCreditBadge,
  kanbanShowsPaymentBadge,
  formatKanbanDate,
  formatKanbanDocumentNumber,
  formatKanbanFinalOrderStatus,
  formatKanbanPaymentStatus,
  isKanbanFinalOrderBilled,
  KANBAN_BUCKETS,
  kanbanCardHref,
  kanbanCountForStage,
  kanbanInitials,
} from "@/features/workflow/model/kanban-display";
import type {
  KanbanCard,
  KanbanCounts,
} from "@/features/workflow/model/kanban.types";
import { statusBadgeClass } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

function KanbanExecutiveTooltip({
  label,
  name,
  imageUrl,
  fallbackClassName,
}: {
  label: string;
  name: string | null;
  imageUrl?: string | null;
  fallbackClassName: string;
}) {
  const displayName = name?.trim() || "Unassigned";
  const avatarUrl = resolveProfileImageUrl(imageUrl);
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className="rounded-full"
            aria-label={`${label}: ${displayName}`}
          />
        }
      >
        <Avatar className="border-background h-9 w-9 border">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
          <AvatarFallback
            className={cn("text-xs font-medium", fallbackClassName)}
          >
            {kanbanInitials(name)}
          </AvatarFallback>
        </Avatar>
      </TooltipTrigger>
      <TooltipContent side="top">
        {label}: {displayName}
      </TooltipContent>
    </Tooltip>
  );
}

function kanbanLostReasonTooltipText({
  isError,
  isPending,
  reason,
}: {
  isError: boolean;
  isPending: boolean;
  reason: string | null | undefined;
}): string {
  if (isError) return "Could not load reason";
  if (reason) return reason;
  if (isPending) return "Loading reason…";
  return "No reason recorded";
}

function KanbanCardBody({ card }: { card: KanbanCard }) {
  const payment = kanbanShowsPaymentBadge(card)
    ? formatKanbanPaymentStatus(card.paymentStatus)
    : null;
  const credit = kanbanShowsCreditBadge(card.stage)
    ? formatKanbanCreditStatus(card.isCredited)
    : null;
  const finalOrderStatus =
    card.stage === "final-order"
      ? formatKanbanFinalOrderStatus(card.documentStatus)
      : null;
  const backup = card.backupExecutiveNames[0] ?? null;

  return (
    <>
      <ReflectiveCard
        name={card.partyName || card.refName}
        role=""
        badge={formatKanbanDocumentNumber(card.documentNumber)}
        status={formatKanbanDate(card.date)}
        idLabel=""
        idValue=""
        videoSrc={undefined}
        onWebcamError={undefined}
        statusBadges={[
          ...(credit
            ? [
                <StatusBadge
                  key="credit-status"
                  status={credit}
                  tone={kanbanCreditStatusTone(card.isCredited)}
                  compact
                  className="pointer-events-none"
                />,
              ]
            : []),
          ...(payment
            ? [
                <Badge
                  key="payment-status"
                  variant="secondary"
                  className={cn(
                    "pointer-events-none",
                    statusBadgeClass(payment, { compact: true })
                  )}
                >
                  {payment}
                </Badge>,
              ]
            : []),
          ...(finalOrderStatus
            ? [
                <StatusBadge
                  key="final-order-status"
                  status={finalOrderStatus}
                  tone={
                    isKanbanFinalOrderBilled(card.documentStatus)
                      ? "info"
                      : "success"
                  }
                  compact
                  className="pointer-events-none"
                />,
              ]
            : []),
        ]}
        width={288}
        height={120}
        className="w-full"
        style={{ width: "100%" }}
      >
        {null}
      </ReflectiveCard>
      <div className="pointer-events-auto absolute right-3 bottom-2.5 z-20 flex items-center -space-x-1.5">
        <KanbanExecutiveTooltip
          label="Sales"
          name={card.salesExecutiveName}
          imageUrl={card.salesExecutiveProfileUrl}
          fallbackClassName="bg-primary text-primary-foreground"
        />
        {backup ? (
          <KanbanExecutiveTooltip
            label="Backup"
            name={backup}
            fallbackClassName="bg-secondary text-secondary-foreground"
          />
        ) : null}
      </div>
    </>
  );
}

function KanbanCardButton({
  card,
  hasDragged,
  onOpen,
}: {
  card: KanbanCard;
  hasDragged: () => boolean;
  onOpen: (href: string) => void;
}) {
  return (
    <button
      type="button"
      className="relative w-full cursor-pointer text-left"
      aria-label={`${card.partyName || card.refName} ${formatKanbanDocumentNumber(card.documentNumber)}`}
      onClick={() => {
        if (!hasDragged()) {
          onOpen(kanbanCardHref(card));
        }
      }}
    >
      <KanbanCardBody card={card} />
    </button>
  );
}

function LostKanbanCard({
  card,
  hasDragged,
  onOpen,
}: {
  card: KanbanCard;
  hasDragged: () => boolean;
  onOpen: (href: string) => void;
}) {
  const source = kanbanLostCancelSource(card);
  const [reasonRequested, setReasonRequested] = React.useState(false);
  const reasonQuery = useKanbanLostCancelReason(source, reasonRequested);

  if (source == null) {
    return (
      <KanbanCardButton card={card} hasDragged={hasDragged} onOpen={onOpen} />
    );
  }

  return (
    <Tooltip
      onOpenChange={(open) => {
        if (open) setReasonRequested(true);
      }}
    >
      <TooltipTrigger
        render={
          <button
            type="button"
            className="relative w-full cursor-pointer text-left"
            aria-label={`${card.partyName || card.refName} ${formatKanbanDocumentNumber(card.documentNumber)}`}
            onClick={() => {
              if (!hasDragged()) {
                onOpen(kanbanCardHref(card));
              }
            }}
          />
        }
      >
        <KanbanCardBody card={card} />
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-pretty">
        {kanbanLostReasonTooltipText({
          isError: reasonQuery.isError,
          isPending: reasonQuery.isPending || reasonQuery.isFetching,
          reason: reasonQuery.data,
        })}
      </TooltipContent>
    </Tooltip>
  );
}

export function WorkflowKanban({
  cards,
  counts,
}: {
  cards: KanbanCard[];
  counts: KanbanCounts;
}) {
  const router = useRouter();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const dragState = React.useRef({
    isDown: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  return (
    <div
      ref={scrollRef}
      onMouseDown={(event) => {
        const el = scrollRef.current;
        if (!el) return;
        dragState.current = {
          isDown: true,
          startX: event.pageX - el.offsetLeft,
          startY: event.pageY,
          scrollLeft: el.scrollLeft,
          hasDragged: false,
        };
      }}
      onMouseMove={(event) => {
        const el = scrollRef.current;
        if (!el || !dragState.current.isDown) return;
        const x = event.pageX - el.offsetLeft;
        const walkX = x - dragState.current.startX;
        const walkY = event.pageY - dragState.current.startY;
        if (Math.abs(walkY) >= Math.abs(walkX)) return;
        if (Math.abs(walkX) > 5) {
          dragState.current.hasDragged = true;
        }
        el.scrollLeft = dragState.current.scrollLeft - walkX;
      }}
      onMouseUp={() => {
        dragState.current.isDown = false;
      }}
      onMouseLeave={() => {
        dragState.current.isDown = false;
      }}
      className="flex h-full min-h-0 w-full min-w-0 flex-1 cursor-grab touch-pan-x [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain pb-4 select-none active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
    >
      {KANBAN_BUCKETS.map((bucket) => {
        const bucketCards = cards.filter((card) => card.stage === bucket.id);
        return (
          <section
            key={bucket.id}
            aria-label={bucket.title}
            className="border-border/60 bg-background/35 flex h-full min-h-0 min-w-72 flex-1 basis-0 flex-col rounded-lg border p-3 backdrop-blur-md"
          >
            <div className="border-border/50 mb-3 flex items-center justify-between border-b pb-2">
              <h2 className="text-foreground text-sm font-semibold tracking-tight">
                {bucket.title}
              </h2>
              <Badge
                variant="secondary"
                className={cn(
                  bucket.id === "lost" ? statusBadgeClass("Lost") : undefined
                )}
              >
                {kanbanCountForStage(counts, bucket.id)}
              </Badge>
            </div>
            <div
              data-kanban-bucket-scroll
              className="flex min-h-0 flex-1 touch-pan-y flex-col gap-2.5 overflow-y-auto overscroll-y-contain"
            >
              {bucketCards.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center text-xs">
                  No items
                </p>
              ) : (
                bucketCards.map((card) =>
                  card.stage === "lost" ? (
                    <LostKanbanCard
                      key={card.referenceId}
                      card={card}
                      hasDragged={() => dragState.current.hasDragged}
                      onOpen={(href) => router.push(href)}
                    />
                  ) : (
                    <KanbanCardButton
                      key={card.referenceId}
                      card={card}
                      hasDragged={() => dragState.current.hasDragged}
                      onOpen={(href) => router.push(href)}
                    />
                  )
                )
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
