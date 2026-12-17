"use client";

import * as React from "react";

import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { QuotationExportContentOptions } from "@/features/quotation/model/quotation-export-document";
import type { QuotationExportFormat } from "@/features/quotation/export/download-quotation-export-document";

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

  React.useEffect(() => {
    if (!open) return;
    setIncludeDescription(false);
    setIncludeImage(false);
  }, [open]);

  const formatLabel = format === "pdf" ? "PDF" : "Excel";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={glassIamDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Download {formatLabel}</DialogTitle>
        </DialogHeader>

        <div className="flex min-h-0 flex-col">
          <GlassIamDialogScrollArea>
            <DialogDescription className="m-0">
              Choose what to include in the combined items table. Area-wise tables
              are unchanged.
            </DialogDescription>

            <section className="mt-4 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="quotation-export-include-description"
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
                  checked={includeImage}
                  onCheckedChange={(checked) =>
                    setIncludeImage(checked === true)
                  }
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
            </section>
          </GlassIamDialogScrollArea>

          <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={busy}
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              disabled={busy}
              onClick={() =>
                onConfirm({ includeDescription, includeImage })
              }
            >
              Download {formatLabel}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}