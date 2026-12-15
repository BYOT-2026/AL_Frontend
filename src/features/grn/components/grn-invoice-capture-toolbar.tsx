"use client";

import * as React from "react";
import { Camera, Loader2, Paperclip } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  GRN_INVOICE_ATTACH_ACCEPT,
  GRN_INVOICE_CAPTURE_ACCEPT,
} from "@/features/grn/model/grn-invoice-attach";
import { cn } from "@/lib/utils";

export function GrnInvoiceCaptureToolbar({
  className,
  disabled,
  isExtracting,
  attachedFileName,
  onFileSelected,
}: {
  className?: string;
  disabled?: boolean;
  isExtracting?: boolean;
  attachedFileName?: string | null;
  onFileSelected: (file: File) => void;
}) {
  const captureInputRef = React.useRef<HTMLInputElement>(null);
  const attachInputRef = React.useRef<HTMLInputElement>(null);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) onFileSelected(file);
    },
    [onFileSelected]
  );

  const busy = Boolean(disabled || isExtracting);

  return (
    <div
      className={cn(
        "flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center",
        "[&_button]:w-full sm:[&_button]:w-auto",
        className
      )}
    >
      <input
        ref={captureInputRef}
        type="file"
        accept={GRN_INVOICE_CAPTURE_ACCEPT}
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={handleChange}
      />
      <input
        ref={attachInputRef}
        type="file"
        accept={GRN_INVOICE_ATTACH_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={handleChange}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => captureInputRef.current?.click()}
      >
        {isExtracting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Camera className="size-4" aria-hidden />
        )}
        Capture invoice
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => attachInputRef.current?.click()}
      >
        <Paperclip className="size-4" aria-hidden />
        Attach invoice
      </Button>
      {attachedFileName ? (
        <span className="text-muted-foreground w-full truncate text-xs sm:max-w-[min(100%,20rem)] sm:w-auto">
          {attachedFileName}
        </span>
      ) : null}
    </div>
  );
}