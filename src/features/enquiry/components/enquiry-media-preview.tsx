"use client";

import * as React from "react";
import { ChevronDown, FileText } from "lucide-react";

import { EnquirySpreadsheetMediaPreview } from "@/features/enquiry/components/enquiry-spreadsheet-media-preview";
import { Button } from "@/components/ui/button";
import type { EnquiryMediaFile } from "@/features/enquiry/model/enquiry.types";
import {
  enquiryMediaDisplayLabel,
  enquiryMediaKindFromFile,
  resolveEnquiryMediaUrl,
  type EnquiryMediaKind,
} from "@/features/enquiry/model/resolve-enquiry-media-url";
import { useMatchMedia } from "@/lib/hooks/use-match-media";
import { cn } from "@/lib/utils";

type ResolvedEnquiryMedia = {
  key: string;
  label: string;
  href: string;
  kind: EnquiryMediaKind;
};

function resolveMediaList(
  mediaFiles: readonly EnquiryMediaFile[]
): ResolvedEnquiryMedia[] {
  return mediaFiles
    .map((file, index) => {
      const href = resolveEnquiryMediaUrl(file.url);
      if (href === "") return null;
      const label = enquiryMediaDisplayLabel(file, index);
      return {
        key: `${index}:${file.url}`,
        label,
        href,
        kind: enquiryMediaKindFromFile(file, href),
      };
    })
    .filter((row): row is ResolvedEnquiryMedia => row !== null);
}

type EnquiryMediaPreviewLayout = "default" | "aside";

const MEDIA_VIEWPORT_CLASS: Record<
  EnquiryMediaPreviewLayout,
  { box: string; media: string }
> = {
  default: {
    box: "min-h-48",
    media: "max-h-[min(28rem,55vh)]",
  },
  aside: {
    box: "min-h-44 max-h-[min(32rem,62dvh)] max-md:max-h-[min(24rem,42dvh)]",
    media: "max-h-[min(30rem,58dvh)] max-md:max-h-[min(22rem,38dvh)]",
  },
};

const MEDIA_FRAME_HEIGHT_CLASS: Record<EnquiryMediaPreviewLayout, string> = {
  default: "h-[min(28rem,55vh)]",
  aside: "h-[min(30rem,58dvh)] max-md:h-[min(22rem,38dvh)]",
};

type EnquiryMediaPreviewProps = {
  mediaFiles?: readonly EnquiryMediaFile[];
  /** Local file name when upload succeeded but GET `media_files` is not loaded yet. */
  pendingFileName?: string | null;
  /** Shown in the card header (e.g. attach requirement control). */
  headerActions?: React.ReactNode;
  /** Narrow column beside the requirements table (shorter viewport + internal scroll). */
  layout?: EnquiryMediaPreviewLayout;
  /** Collapse preview below the `lg` breakpoint (stacked above the requirements table). */
  collapsibleWhenStacked?: boolean;
  className?: string;
};

function InlineMediaPreview({
  item,
  layout,
}: {
  item: ResolvedEnquiryMedia;
  layout: EnquiryMediaPreviewLayout;
}) {
  const mediaClass = MEDIA_VIEWPORT_CLASS[layout].media;

  if (item.kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- authenticated API media URL
      <img
        src={item.href}
        alt={item.label}
        className={cn(mediaClass, "h-auto w-full object-contain")}
      />
    );
  }

  if (item.kind === "pdf") {
    return (
      <iframe
        title={item.label}
        src={item.href}
        className={cn(
          mediaClass,
          MEDIA_FRAME_HEIGHT_CLASS[layout],
          "bg-background w-full rounded-md border"
        )}
      />
    );
  }

  if (item.kind === "spreadsheet") {
    return (
      <EnquirySpreadsheetMediaPreview
        href={item.href}
        label={item.label}
        embedScroll={layout !== "aside"}
        className={
          layout === "aside"
            ? cn("w-full min-w-full", MEDIA_FRAME_HEIGHT_CLASS.aside)
            : undefined
        }
      />
    );
  }

  if (item.kind === "document") {
    return (
      <iframe
        title={item.label}
        src={item.href}
        className={cn(
          mediaClass,
          MEDIA_FRAME_HEIGHT_CLASS[layout],
          "bg-background w-full rounded-md border"
        )}
      />
    );
  }

  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 px-2 text-sm">
      <FileText className="size-8 opacity-60" aria-hidden />
      <p className="line-clamp-3 font-medium text-foreground">{item.label}</p>
      <p>Preview is not available for this file type.</p>
    </div>
  );
}

export function EnquiryMediaPreview({
  mediaFiles = [],
  pendingFileName = null,
  headerActions,
  layout = "default",
  collapsibleWhenStacked = true,
  className,
}: EnquiryMediaPreviewProps) {
  const viewport = MEDIA_VIEWPORT_CLASS[layout];
  const items = React.useMemo(() => resolveMediaList(mediaFiles), [mediaFiles]);
  const pendingLabel = pendingFileName?.trim() ?? "";
  const [activeIndex, setActiveIndex] = React.useState(0);
  const stackedLayout = useMatchMedia("(max-width: 1023px)");
  const canCollapse = collapsibleWhenStacked && stackedLayout;
  const [previewExpanded, setPreviewExpanded] = React.useState(false);
  const previewBodyId = React.useId();
  const hasPreviewSource = items.length > 0 || pendingLabel !== "";
  const showPreviewBody = !canCollapse || previewExpanded;

  React.useEffect(() => {
    setActiveIndex((index) =>
      items.length === 0 ? 0 : Math.min(index, items.length - 1)
    );
  }, [items.length]);

  const active = items[activeIndex] ?? items[0] ?? null;
  const spreadsheetFillsGrayFrame =
    active?.kind === "spreadsheet" && layout === "default";

  return (
    <section
      className={cn(
        "border-border/60 bg-background/40 flex min-h-0 flex-col gap-3 overflow-hidden rounded-xl border p-4",
        className
      )}
      aria-label="Media preview"
    >
      <div className="flex shrink-0 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {canCollapse ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0"
                aria-expanded={previewExpanded}
                aria-controls={previewBodyId}
                onClick={() => setPreviewExpanded((open) => !open)}
              >
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-200",
                    previewExpanded && "rotate-180"
                  )}
                  aria-hidden
                />
                <span className="sr-only">
                  {previewExpanded ? "Collapse" : "Expand"} media preview
                </span>
              </Button>
            ) : null}
            <h3 className="text-sm font-semibold">Media Preview</h3>
          </div>
          {headerActions ? (
            <div className="flex shrink-0 items-center">{headerActions}</div>
          ) : null}
        </div>
        {canCollapse && hasPreviewSource && !previewExpanded ? (
          <p
            className="text-muted-foreground min-w-0 truncate pl-9 text-xs"
            title={active?.label ?? pendingLabel}
          >
            {active?.label ?? pendingLabel}
          </p>
        ) : null}
      </div>

      {showPreviewBody ? (
      <div
        id={previewBodyId}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden overscroll-y-contain"
      >
        <div
          className={cn(
            "border-border/50 flex min-h-0 flex-col overflow-hidden rounded-lg border bg-background",
            viewport.box
          )}
        >
          <div
            className={cn(
              "flex min-h-0 flex-1",
              layout === "default" && "bg-muted/35 p-2",
              spreadsheetFillsGrayFrame ? "overflow-hidden" : "overflow-auto",
              active?.kind === "spreadsheet"
                ? "w-full items-stretch justify-start"
                : layout === "aside"
                  ? "items-stretch justify-start p-0"
                  : "items-center justify-center"
            )}
          >
            {active ? (
              <InlineMediaPreview item={active} layout={layout} />
            ) : pendingLabel !== "" ? (
              <div className="text-muted-foreground flex flex-col items-center gap-2 p-4 text-center text-sm">
                <FileText className="size-8 opacity-60" aria-hidden />
                <p className="font-medium text-foreground">{pendingLabel}</p>
                <p className="text-xs">
                  Preview when the server returns media files.
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground px-4 text-sm">
                No source file attached.
              </p>
            )}
          </div>

          {items.length > 1 ? (
            <div className="border-border/50 flex shrink-0 items-center justify-between gap-2 border-t px-1 py-1.5">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={activeIndex <= 0}
                onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
              >
                Previous
              </Button>
              <span className="text-muted-foreground text-xs tabular-nums">
                {activeIndex + 1} / {items.length}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={activeIndex >= items.length - 1}
                onClick={() =>
                  setActiveIndex((index) =>
                    Math.min(items.length - 1, index + 1)
                  )
                }
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>

        {items.length > 1 ? (
          <ul className="flex flex-col gap-1" aria-label="Attached files">
            {items.map((item, index) => {
              const selected = index === activeIndex;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "flex w-full min-w-0 items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs transition-colors",
                      selected
                        ? "border-border bg-background font-medium"
                        : "border-transparent bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                    aria-current={selected ? "true" : undefined}
                  >
                    <FileText className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : active ? (
          <p
            className="text-muted-foreground shrink-0 truncate text-xs"
            title={active.label}
          >
            {active.label}
          </p>
        ) : null}
      </div>
      ) : null}
    </section>
  );
}