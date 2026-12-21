"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import {
  GlassIamDialogScrollArea,
  glassIamDialogFooterClassName,
  modalDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { QuotationExportContentOptions } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportFormat } from "@/features/quotation/export/download-quotation-export-document";
import { cn } from "@/lib/utils";

/** Popover modal panels are solid white; default checkbox borders disappear without a fill. */
const EXPORT_MODAL_CHECKBOX_CLASS =
  "border-foreground/25 bg-background dark:border-input dark:bg-input/30";

export type QuotationExportDownloadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  format: QuotationExportFormat;
  busy?: boolean;
  onConfirm: (options: QuotationExportContentOptions) => void;
};

export function QuotationExportDownloadDialog({
  open,
  onOpenChange,
  format,
  busy = false,
  onConfirm,
}: QuotationExportDownloadDialogProps) {
  const [includeDescription, setIncludeDescription] = React.useState(false);
  const [includeImage, setIncludeImage] = React.useState(false);
  const [includeRemarks, setIncludeRemarks] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setIncludeDescription(false);
    setIncludeImage(false);
    setIncludeRemarks(false);
  }, [open]);

  const formatLabel = format === "pdf" ? "PDF" : "Excel";

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal>
      <DialogContent className={modalDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Download {formatLabel}</DialogTitle>
        </DialogHeader>

        <GlassIamDialogScrollArea>
          <DialogDescription className="m-0">
            Choose what to include in the combined items table. Area-wise tables
            are unchanged.
          </DialogDescription>

          <section className="mt-4 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="quotation-export-include-description"
                className={cn(EXPORT_MODAL_CHECKBOX_CLASS, "mt-0.5")}
                checked={includeDescription}
                onCheckedChange={(checked) =>
                  setIncludeDescription(checked === true)
                }
                disabled={busy}
              />
              <div className="grid gap-1">
                <Label
                  htmlFor="quotation-export-include-description"
                  className="text-sm font-medium leading-none"
                >
                  Item description
                </Label>
                <p className="text-muted-foreground text-sm">
                  Catalog description text in the Description column.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="quotation-export-include-image"
                className={cn(EXPORT_MODAL_CHECKBOX_CLASS, "mt-0.5")}
                checked={includeImage}
                onCheckedChange={(checked) => setIncludeImage(checked === true)}
                disabled={busy}
              />
              <div className="grid gap-1">
                <Label
                  htmlFor="quotation-export-include-image"
                  className="text-sm font-medium leading-none"
                >
                  Product images
                </Label>
                <p className="text-muted-foreground text-sm">
                  Thumbnails in the Image column (PDF and Excel).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="quotation-export-include-remarks"
                className={cn(EXPORT_MODAL_CHECKBOX_CLASS, "mt-0.5")}
                checked={includeRemarks}
                onCheckedChange={(checked) =>
                  setIncludeRemarks(checked === true)
                }
                disabled={busy}
              />
              <div className="grid gap-1">
                <Label
                  htmlFor="quotation-export-include-remarks"
                  className="text-sm font-medium leading-none"
                >
                  Line remarks
                </Label>
                <p className="text-muted-foreground text-sm">
                  Remarks from each combined line in the Remarks column.
                </p>
              </div>
            </div>
          </section>
        </GlassIamDialogScrollArea>

        <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="saveSubmit"
            disabled={busy}
            onClick={() =>
              onConfirm({ includeDescription, includeImage, includeRemarks })
            }
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : null}
            Download {formatLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}