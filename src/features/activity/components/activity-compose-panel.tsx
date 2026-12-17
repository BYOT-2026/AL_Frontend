"use client";

import * as React from "react";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ACTIVITY_REMARKS_MAX_LENGTH,
  ACTIVITY_VIA_OPTIONS,
  type ActivityViaId,
} from "@/features/activity/model/activity.constants";
import { defaultActivityCreatePayload } from "@/features/activity/model/activity-display";
import {
  parseActivityComposeForm,
  type ActivityComposeFieldErrors,
} from "@/features/activity/model/activity-compose.schema";
import { useCreateActivity } from "@/features/activity/hooks/use-create-activity";
import {
  ACTIVITY_COMPOSE_ACTION_BUTTON_CLASS,
  ACTIVITY_COMPOSE_PANEL_SHELL_CLASS,
  ACTIVITY_COMPOSE_VIA_TOGGLE_CLASS,
} from "@/features/activity/lib/activity-tab-layout";
import { cn } from "@/lib/utils";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultWireTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}:00`;
}

function wireTimeFromInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return defaultWireTime();
  return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
}

function nowTimeInputValue(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function ActivityComposePanel({
  referenceId,
  documentNumber,
  stageLabel,
  disabled,
  className,
}: {
  referenceId: string | null;
  documentNumber: string | null;
  stageLabel: string | null;
  disabled?: boolean;
  className?: string;
}) {
  const trimmedReference = referenceId?.trim() ?? "";
  if (trimmedReference) {
    return (
      <ActivityComposePanelConnected
        referenceId={trimmedReference}
        documentNumber={documentNumber}
        stageLabel={stageLabel}
        disabled={disabled}
        className={className}
      />
    );
  }
  return (
    <ActivityComposePanelForm
      disabled
      pending={false}
      className={className}
      onSubmit={() => {}}
    />
  );
}

function ActivityComposePanelConnected({
  referenceId,
  documentNumber,
  stageLabel,
  disabled,
  className,
}: {
  referenceId: string;
  documentNumber: string | null;
  stageLabel: string | null;
  disabled?: boolean;
  className?: string;
}) {
  const createActivity = useCreateActivity(referenceId);

  const submit = React.useCallback(
    async (
      mode: "follow_up" | "interaction",
      values: ActivityComposeSubmitValues
    ) => {
      try {
        await createActivity.mutateAsync(
          defaultActivityCreatePayload({
            via: values.via,
            date: values.date,
            time: values.time,
            remarks: values.remarks,
            referenceId,
            documentNumber,
            stageLabel,
            mode,
          })
        );
        toast.success(
          mode === "follow_up" ? "Follow-up scheduled" : "Interaction logged"
        );
      } catch (error) {
        toast.error("Could not save activity", {
          description: userFacingApiMessage(error),
        });
        throw error;
      }
    },
    [createActivity, documentNumber, referenceId, stageLabel]
  );

  return (
    <ActivityComposePanelForm
      disabled={disabled}
      pending={createActivity.isPending}
      className={className}
      onSubmit={submit}
    />
  );
}

type ActivityComposeSubmitValues = {
  via: ActivityViaId;
  date: string;
  time: string;
  remarks: string;
};

function ActivityComposePanelForm({
  disabled,
  pending,
  className,
  onSubmit,
}: {
  disabled?: boolean;
  pending: boolean;
  className?: string;
  onSubmit: (
    mode: "follow_up" | "interaction",
    values: ActivityComposeSubmitValues
  ) => void | Promise<void>;
}) {
  const [via, setVia] = React.useState<ActivityViaId>("Call");
  const [date, setDate] = React.useState<Date | undefined>(() => new Date());
  const [timeInput, setTimeInput] = React.useState(nowTimeInputValue);
  const [remarks, setRemarks] = React.useState("");
  const [fieldErrors, setFieldErrors] =
    React.useState<ActivityComposeFieldErrors>({});

  const remarksCount = remarks.length;
  const formDisabled = disabled || pending;

  const resetAfterSubmit = React.useCallback(() => {
    setRemarks("");
    setDate(new Date());
    setTimeInput(nowTimeInputValue());
    setFieldErrors({});
  }, []);

  const buildValues = React.useCallback((): ActivityComposeSubmitValues | null => {
    const parsed = parseActivityComposeForm({
      via,
      date: date ? toIsoDate(date) : "",
      time: timeInput.trim(),
      remarks,
    });
    if (!parsed.success) {
      setFieldErrors(parsed.fieldErrors);
      toast.error("Fill in all required fields");
      return null;
    }
    setFieldErrors({});
    return {
      via: parsed.data.via as ActivityViaId,
      date: parsed.data.date,
      time: wireTimeFromInput(parsed.data.time),
      remarks: parsed.data.remarks,
    };
  }, [date, remarks, timeInput, via]);

  const handleSubmit = React.useCallback(
    async (mode: "follow_up" | "interaction") => {
      const values = buildValues();
      if (!values) return;
      try {
        await onSubmit(mode, values);
        resetAfterSubmit();
      } catch {
        // Toast handled upstream.
      }
    },
    [buildValues, onSubmit, resetAfterSubmit]
  );

  return (
    <section
      className={cn(
        ACTIVITY_COMPOSE_PANEL_SHELL_CLASS,
        "flex w-full flex-col gap-4 self-start p-4 sm:p-5",
        className
      )}
      aria-labelledby="activity-compose-heading"
    >
      <FormField
        label="Communication via"
        required
        error={fieldErrors.via}
        className="gap-2"
      >
      <div className="grid grid-cols-5 gap-1.5 max-md:grid-cols-3 max-md:gap-1 max-md:[&_button]:px-1 max-md:[&_button]:py-2 max-md:[&_button_span]:text-[10px] max-md:[&_button_svg]:size-3.5">
        {ACTIVITY_VIA_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = via === option.id;
          return (
            <button
              key={option.id}
              type="button"
              disabled={formDisabled}
              aria-pressed={selected}
              className={cn(
                ACTIVITY_COMPOSE_VIA_TOGGLE_CLASS,
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border/60 bg-background/40 text-muted-foreground hover:bg-muted/50"
              )}
              onClick={() => {
                setVia(option.id);
                setFieldErrors((prev) => ({ ...prev, via: undefined }));
              }}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField
          label="Date"
          htmlFor="activity-date"
          required
          error={fieldErrors.date}
        >
          <DatePicker
            id="activity-date"
            date={date}
            disabled={formDisabled}
            className="w-full justify-start"
            onChange={(next) => {
              setDate(next);
              setFieldErrors((prev) => ({ ...prev, date: undefined }));
            }}
          />
        </FormField>
        <FormField
          label="Time"
          htmlFor="activity-time"
          required
          error={fieldErrors.time}
        >
          <Input
            id="activity-time"
            type="time"
            className="h-8 appearance-none bg-background/35 text-base md:text-sm"
            disabled={formDisabled}
            value={timeInput}
            onChange={(event) => {
              setTimeInput(event.target.value);
              setFieldErrors((prev) => ({ ...prev, time: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.time)}
          />
        </FormField>
      </div>
      <FormField
        label="Remarks"
        htmlFor="activity-remarks"
        required
        error={fieldErrors.remarks}
      >
        <div className="space-y-1.5">
          <Textarea
            id="activity-remarks"
            rows={3}
            disabled={formDisabled}
            maxLength={ACTIVITY_REMARKS_MAX_LENGTH}
            placeholder="Short remark (max 100 chars)"
            value={remarks}
            onChange={(event) => {
              setRemarks(event.target.value);
              setFieldErrors((prev) => ({ ...prev, remarks: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.remarks)}
            className="min-h-[4.5rem] resize-none bg-background/35"
          />
          <p className="text-muted-foreground text-xs" aria-live="polite">
            {remarksCount}/{ACTIVITY_REMARKS_MAX_LENGTH}
          </p>
        </div>
      </FormField>
      <div className="grid grid-cols-2 gap-1.5">
        <Button
          type="button"
          variant="outline"
          disabled={formDisabled}
          className={ACTIVITY_COMPOSE_ACTION_BUTTON_CLASS}
          onClick={() => void handleSubmit("follow_up")}
        >
          <CalendarClock className="size-4 shrink-0" aria-hidden />
          <span className="text-left">Schedule follow up</span>
        </Button>
        <Button
          type="button"
          variant="default"
          disabled={formDisabled}
          className={ACTIVITY_COMPOSE_ACTION_BUTTON_CLASS}
          onClick={() => void handleSubmit("interaction")}
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          <span className="text-left">Log interaction</span>
        </Button>
      </div>
    </section>
  );
}