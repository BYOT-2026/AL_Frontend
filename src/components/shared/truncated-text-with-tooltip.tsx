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
};

export function TruncatedTextWithTooltip({
  text,
  emptyPlaceholder = "—",
  className,
  maxWidthClass = "max-w-[14rem]",
}: TruncatedTextWithTooltipProps) {
  const trimmed = text?.trim() ?? "";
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

  const trigger = (
    <span
      ref={ref}
      className={cn("block min-w-0 truncate", maxWidthClass, className)}
      tabIndex={isTruncated ? 0 : undefined}
    >
      {trimmed}
    </span>
  );

  if (!isTruncated) {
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
          {trimmed}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}