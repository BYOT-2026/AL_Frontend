"use client";

import * as React from "react";
import { Loader2, Paperclip } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ENQUIRY_REQUIREMENTS_ATTACH_ACCEPT } from "@/features/enquiry/model/enquiry-requirements-attach";
import { validateEnquiryRequirementsFile } from "@/features/enquiry/model/validate-enquiry-requirements-file";
import { cn } from "@/lib/utils";

export function EnquiryRequirementsAttachToolbar({
  className,
  disabled = false,
  attachedFileName,
  caption,
  pending = false,
  onBeforeOpen,
  onFileSelected,
  inline = false,
  showCaption = true,
  showAttachedFileName = true,
}: {
  className?: string;
  disabled?: boolean;
  attachedFileName?: string | null;
  caption?: string;
  pending?: boolean;
  onBeforeOpen?: () => boolean;
  onFileSelected?: (file: File) => void;
  /** Compact layout for the media preview header row. */
  inline?: boolean;
  showCaption?: boolean;
  showAttachedFileName?: boolean;
}) {
  const attachInputRef = React.useRef<HTMLInputElement>(null);

  const busy = Boolean(disabled || pending);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      void (async () => {
        const fileCheck = await validateEnquiryRequirementsFile(file);
        if (!fileCheck.ok) {
          toast.error(fileCheck.title, { description: fileCheck.description });
          return;
        }
        if (onFileSelected) {
          onFileSelected(file);
          return;
        }
        toast.message("Attach file", {
          description: "Enquiry attachment upload is not wired yet.",
        });
      })();
    },
    [onFileSelected]
  );

  return (
    <div
      className={cn(
        inline ? "flex flex-col gap-1" : "flex w-full flex-col gap-2",
        className
      )}
    >
    <div
      className={cn(
        inline
          ? "flex flex-col items-stretch gap-1"
          : cn(
              "flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center",
              "[&_button]:w-full sm:[&_button]:w-auto"
            )
      )}
    >
      <input
        ref={attachInputRef}
        type="file"
        accept={ENQUIRY_REQUIREMENTS_ATTACH_ACCEPT}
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
        aria-busy={pending}
        onClick={() => {
          if (onBeforeOpen && !onBeforeOpen()) return;
          attachInputRef.current?.click();
        }}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Paperclip className="size-4" aria-hidden />
        )}
        <span className="sm:hidden">Attach file</span>
        <span className="hidden sm:inline">Attach Requirement File</span>
      </Button>
      {showAttachedFileName && attachedFileName ? (
        <span
          className={cn(
            "text-muted-foreground truncate text-xs",
            inline
              ? "max-w-[min(100%,14rem)] text-right"
              : "w-full sm:max-w-[min(100%,20rem)] sm:w-auto"
          )}
        >
          {attachedFileName}
        </span>
      ) : null}
    </div>
      {showCaption && caption ? (
        <p className="text-muted-foreground text-xs">{caption}</p>
      ) : null}
    </div>
  );
}