"use client";

import { Loader2, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  isEnquiryExtractionFailed,
  isEnquiryExtractionPending,
  type EnquiryExtraction,
} from "@/features/enquiry/model/enquiry-extraction.types";

export function EnquiryExtractionStatusBanner({
  extractions,
  retryingId,
  onRetry,
}: {
  extractions: readonly EnquiryExtraction[];
  retryingId?: string | null;
  onRetry?: (extractionId: string) => void;
}) {
  const pending = extractions.filter((item) =>
    isEnquiryExtractionPending(item.status)
  );
  const failed = extractions.filter((item) =>
    isEnquiryExtractionFailed(item.status)
  );

  if (pending.length === 0 && failed.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      {pending.map((item) => (
        <div
          key={item.id}
          className="border-border/60 bg-background/50 flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm"
        >
          <Loader2
            className="text-muted-foreground size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <span className="font-medium">Extracting requirements…</span>
            {item.fileName ? (
              <span className="text-muted-foreground ml-1.5 text-xs">
                {item.fileName}
              </span>
            ) : null}
          </div>
          <StatusBadge status={item.status} tone="info" compact />
        </div>
      ))}

      {failed.map((item) => {
        const isRetrying = retryingId === item.id;
        return (
          <div
            key={item.id}
            role="alert"
            className="border-destructive/30 bg-destructive/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status="Failed" tone="danger" compact />
                {item.fileName ? (
                  <span className="truncate text-xs font-medium">
                    {item.fileName}
                  </span>
                ) : null}
              </div>
              <p className="text-muted-foreground text-xs">
                {item.failureReason ?? "Requirement extraction failed."}
              </p>
            </div>
            {onRetry ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRetrying}
                aria-busy={isRetrying}
                onClick={() => onRetry(item.id)}
              >
                {isRetrying ? (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                )}
                Retry
              </Button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
