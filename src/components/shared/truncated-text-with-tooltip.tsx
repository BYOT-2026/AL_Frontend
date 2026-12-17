"use client";

import * as React from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type TruncatedTextWithTooltipProps = {
  text: string | null | undefined;
  emptyPlaceholder?: string;
  className?: string;
  /** Width constraint on the visible (truncated) line. */
  maxWidthClass?: string;
  /** Tooltip body when different from visible text (e.g. multiline backup executives). */
  tooltipText?: string | null | undefined;
  /** Show tooltip even when the line is not ellipsized (e.g. many short names). */
  alwaysShowTooltip?: boolean;
};

export function TruncatedTextWithTooltip({
  text,
  emptyPlaceholder = "—",
  className,
  maxWidthClass = "max-w-[14rem]",
  tooltipText,
  alwaysShowTooltip = false,
}: TruncatedTextWithTooltipProps) {
  const trimmed = text?.trim() ?? "";
  const tooltipTrimmed = (tooltipText?.trim() ?? trimmed) || "";
  const ref = React.useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = React.useState(false);

  const measureTruncation = React.useCallback(() => {
    const node = ref.current;
    if (!node) return;
    setIsTruncated(node.scrollWidth > node.clientWidth);
  }, []);

  React.useLayoutEffect(() => {
    measureTruncation();
  }, [measureTruncation, trimmed]);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureTruncation());
    observer.observe(node);
    return () => observer.disconnect();
  }, [measureTruncation]);

  if (trimmed === "") {
    return <span className={className}>{emptyPlaceholder}</span>;
  }

  const showTooltip =
    tooltipTrimmed !== "" && (alwaysShowTooltip || isTruncated);

  const trigger = (
    <span
      ref={ref}
      className={cn("block min-w-0 truncate", maxWidthClass, className)}
      tabIndex={showTooltip ? 0 : undefined}
    >
      {trimmed}
    </span>
  );

  if (!showTooltip) {
    return trigger;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={trigger} />
      <TooltipContent
        side="top"
        className="!block !h-auto !w-auto max-w-[min(20rem,calc(100vw-2rem))] text-left"
      >
        <span className="block min-w-0 break-words [overflow-wrap:anywhere] whitespace-pre-wrap">
          {tooltipTrimmed}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}