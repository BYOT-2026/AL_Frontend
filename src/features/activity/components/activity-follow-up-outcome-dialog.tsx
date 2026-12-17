"use client";

import * as React from "react";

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
import {
  ACTIVITY_OUTCOME_REASON_MAX_LENGTH,
  activityOutcomeReasonSchema,
} from "@/features/activity/model/activity-outcome-reason.schema";
import {
  GlassIamDialogScrollArea,
  modalDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { GLASS_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type ActivityFollowUpOutcomeKind = "success" | "failure";

export function ActivityFollowUpOutcomeDialog({
  open,
  onOpenChange,
  outcome,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  outcome: ActivityFollowUpOutcomeKind | null;
  busy?: boolean;
  onConfirm: (reason: string) => void | Promise<void>;
}) {
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) {
      setMessage("");
      setError(null);
    }
  }, [open]);

  if (!outcome) {
    return null;
  }

  const title =
    outcome === "success" ? "Success message" : "Failure message";
  const description =
    outcome === "success"
      ? "Record what went well. This is saved on the follow-up as the reason."
      : "Record what went wrong. This is saved on the follow-up as the reason.";

  const handleConfirm = () => {
    const parsed = activityOutcomeReasonSchema.safeParse(message);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Message is required");
      return;
    }
    setError(null);
    void onConfirm(parsed.data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(GLASS_DIALOG_SHELL_CLASS, modalDialogContentClassName("sm:max-w-md"))}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <GlassIamDialogScrollArea>
        <FormField
          label={title}
          htmlFor="activity-outcome-reason"
          required
          error={error ?? undefined}
        >
          <Textarea
            id="activity-outcome-reason"
            rows={4}
            value={message}
            disabled={busy}
            maxLength={ACTIVITY_OUTCOME_REASON_MAX_LENGTH}
            placeholder={
              outcome === "success"
                ? "e.g. Customer confirmed the quotation"
                : "e.g. No response after three attempts"
            }
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setMessage(event.target.value);
              if (event.target.value.trim()) setError(null);
            }}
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
          <Button type="button" disabled={busy} onClick={handleConfirm}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}