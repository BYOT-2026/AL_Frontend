"use client";

import { Loader2 } from "lucide-react";

import {
  GlassIamDialogScrollArea,
  glassIamDialogFooterClassName,
  modalDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";

export type SalesOrderEditAccessDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: string;
  onReasonChange: (reason: string) => void;
  busy?: boolean;
  onRequest: () => void;
};

export function SalesOrderEditAccessDialog({
  open,
  onOpenChange,
  reason,
  onReasonChange,
  busy = false,
  onRequest,
}: SalesOrderEditAccessDialogProps) {
  const canSubmit = reason.trim().length > 0 && !busy;

  return (
    <Dialog
      open={open}
      modal
      onOpenChange={(next) => {
        if (busy && !next) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className={modalDialogContentClassName("sm:max-w-md")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Request Edit Access</DialogTitle>
          <DialogDescription>
            A confirmed sales order stays locked until someone approves this
            request.
          </DialogDescription>
        </DialogHeader>
        <GlassIamDialogScrollArea>
          <FormField
            label="Edit-access reason"
            htmlFor="so-edit-reason"
            required
          >
            <Textarea
              id="so-edit-reason"
              rows={3}
              value={reason}
              disabled={busy}
              onChange={(event) => onReasonChange(event.target.value)}
            />
          </FormField>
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
          <Button type="button" disabled={!canSubmit} onClick={onRequest}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : null}
            Request Edit Access
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
